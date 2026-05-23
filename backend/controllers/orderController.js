const { Order, OrderItem, Product, User, SalesLog, sequelize } = require('../models');
const { emitOrderStatus, emitNotification } = require('../services/socketService');
const PDFDocument = require('pdfkit');

// Create Order
exports.createOrder = async (req, res, next) => {
  const transaction = await sequelize.transaction();
  try {
    const { items, paymentMethod, deliveryAddress, notes } = req.body;
    const customerId = req.user.id;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart items cannot be empty' });
    }

    let totalAmount = 0;
    const orderItemsToCreate = [];

    // Verify stock and calculate price
    for (const item of items) {
      const product = await Product.findByPk(item.productId, { transaction });
      if (!product) {
        await transaction.rollback();
        return res.status(404).json({ success: false, message: `Product with ID ${item.productId} not found` });
      }

      if (product.stockQuantity < item.quantity) {
        await transaction.rollback();
        return res.status(400).json({ 
          success: false, 
          message: `Insufficient stock for product "${product.name}". Remaining stock: ${product.stockQuantity}` 
        });
      }

      // Calculate total
      const itemPrice = parseFloat(product.price);
      totalAmount += itemPrice * item.quantity;

      // Deplete stock
      product.stockQuantity -= item.quantity;
      await product.save({ transaction });

      orderItemsToCreate.push({
        productId: product.id,
        quantity: item.quantity,
        price: itemPrice
      });
    }

    // Create main Order
    // Customer order might need delivery if address is provided, or pick-up.
    // If Admin/Sales Manager makes order at POS, payment might be confirmed immediately.
    const isPOSOrder = ['Admin', 'Sales Manager'].includes(req.user.role);
    const orderStatus = isPOSOrder ? 'Confirmed' : 'Pending';
    const paymentStatus = isPOSOrder ? 'Paid' : 'Unpaid';

    const order = await Order.create({
      customerId,
      totalAmount,
      status: orderStatus,
      paymentStatus,
      paymentMethod: paymentMethod || 'Cash',
      deliveryAddress: deliveryAddress || 'In-store Pickup',
      notes
    }, { transaction });

    // Link items
    const finalizedItems = orderItemsToCreate.map(item => ({
      ...item,
      orderId: order.id
    }));
    await OrderItem.bulkCreate(finalizedItems, { transaction });

    // If order is paid, generate a Sales Log
    if (paymentStatus === 'Paid') {
      await SalesLog.create({
        orderId: order.id,
        amount: totalAmount,
        transactionDate: new Date(),
        paymentMethod: paymentMethod || 'Cash',
        status: 'Completed'
      }, { transaction });
    }

    await transaction.commit();

    // Trigger Socket.io real-time alerts
    emitNotification(customerId, `Your order #${order.id} has been placed successfully!`, 'Order');
    // Notify staff channel of new order
    emitOrderStatus(order.id, order.status, { orderId: order.id, totalAmount });

    // Query full details to return
    const completedOrder = await Order.findByPk(order.id, {
      include: [
        { model: OrderItem, as: 'items', include: [{ model: Product, as: 'product', attributes: ['id', 'name', 'imageUrl'] }] }
      ]
    });

    return res.status(201).json({
      success: true,
      message: 'Order created successfully',
      order: completedOrder
    });

  } catch (error) {
    if (transaction) await transaction.rollback();
    next(error);
  }
};

// Get all orders (filtered)
exports.getOrders = async (req, res, next) => {
  try {
    const { status, customerId } = req.query;
    const where = {};

    // Customers can only see their own orders
    if (req.user.role === 'Customer') {
      where.customerId = req.user.id;
    } else if (customerId) {
      // Staff filtering by customer
      where.customerId = customerId;
    }

    if (status) {
      where.status = status;
    }

    const orders = await Order.findAll({
      where,
      include: [
        { model: OrderItem, as: 'items', include: [{ model: Product, as: 'product', attributes: ['id', 'name', 'price', 'imageUrl'] }] },
        { model: User, as: 'customer', attributes: ['id', 'username', 'email', 'phone', 'address'] }
      ],
      order: [['id', 'DESC']]
    });

    return res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    next(error);
  }
};

// Get order by ID
exports.getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findByPk(req.params.id, {
      include: [
        { model: OrderItem, as: 'items', include: [{ model: Product, as: 'product', attributes: ['id', 'name', 'price', 'imageUrl'] }] },
        { model: User, as: 'customer', attributes: ['id', 'username', 'email', 'phone', 'address'] }
      ]
    });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Auth check
    if (req.user.role === 'Customer' && order.customerId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this order' });
    }

    return res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

// Update order status
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status, paymentStatus } = req.body;
    const orderId = req.params.id;

    const order = await Order.findByPk(orderId, {
      include: [{ model: User, as: 'customer' }]
    });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (status) {
      order.status = status;

      // Handle Sales Log triggers
      if (status === 'Confirmed' && order.paymentStatus === 'Unpaid' && paymentStatus === 'Paid') {
        order.paymentStatus = 'Paid';
        // Log sales if not already recorded
        const exists = await SalesLog.findOne({ where: { orderId } });
        if (!exists) {
          await SalesLog.create({
            orderId,
            amount: order.totalAmount,
            transactionDate: new Date(),
            paymentMethod: order.paymentMethod,
            status: 'Completed'
          });
        }
      }

      // If status changes to Cancelled, refund stock
      if (status === 'Cancelled') {
        const items = await OrderItem.findAll({ where: { orderId } });
        for (const item of items) {
          const product = await Product.findByPk(item.productId);
          if (product) {
            product.stockQuantity += item.quantity;
            await product.save();
          }
        }
        // Refund Sales Log if any
        await SalesLog.update({ status: 'Refunded' }, { where: { orderId } });
      }
    }

    if (paymentStatus) {
      order.paymentStatus = paymentStatus;
      if (paymentStatus === 'Paid') {
        const exists = await SalesLog.findOne({ where: { orderId } });
        if (!exists) {
          await SalesLog.create({
            orderId,
            amount: order.totalAmount,
            transactionDate: new Date(),
            paymentMethod: order.paymentMethod,
            status: 'Completed'
          });
        }
      }
    }

    await order.save();

    // Trigger live websockets updates
    emitOrderStatus(order.id, order.status, { 
      orderId: order.id, 
      paymentStatus: order.paymentStatus 
    });
    
    emitNotification(
      order.customerId, 
      `Your order #${order.id} status has been updated to "${order.status}"`, 
      'Order'
    );

    return res.json({ 
      success: true, 
      message: `Order status updated to ${order.status}`,
      order 
    });
  } catch (error) {
    next(error);
  }
};

// Download PDF Invoice
exports.downloadInvoice = async (req, res, next) => {
  try {
    const order = await Order.findByPk(req.params.id, {
      include: [
        { model: OrderItem, as: 'items', include: [{ model: Product, as: 'product' }] },
        { model: User, as: 'customer', attributes: ['username', 'email', 'phone', 'address'] }
      ]
    });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Customers can only access their own invoices
    if (req.user.role === 'Customer' && order.customerId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Unauthorized access' });
    }

    // Set Response Headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=XM_Invoice_${order.id}.pdf`);

    // Create PDF Document using pdfkit
    const doc = new PDFDocument({ margin: 50 });
    doc.pipe(res);

    // Header
    doc
      .fillColor('#444444')
      .fontSize(20)
      .text('XM BAKERIES LTD', 50, 57)
      .fontSize(10)
      .text('Nyarugenge District, Kigali City, Rwanda', 50, 80)
      .text('Phone: +250 788 111 222 | Email: sales@xmbakeries.rw', 50, 95)
      .fontSize(20)
      .text('INVOICE', 400, 57, { align: 'right' })
      .moveDown();

    // Horizontal Line
    doc.moveTo(50, 115).lineTo(550, 115).stroke();

    // Order Info
    doc
      .fontSize(10)
      .text(`Invoice Number: INV-2026-${order.id}`, 50, 130)
      .text(`Date Placed: ${new Date(order.createdAt).toLocaleDateString()}`, 50, 145)
      .text(`Payment Method: ${order.paymentMethod}`, 50, 160)
      .text(`Payment Status: ${order.paymentStatus}`, 50, 175)
      .text(`Order Status: ${order.status}`, 50, 190)
      
      .text('Billed To:', 350, 130)
      .text(`Name: ${order.customer.username}`, 350, 145)
      .text(`Email: ${order.customer.email}`, 350, 160)
      .text(`Phone: ${order.customer.phone || 'N/A'}`, 350, 175)
      .text(`Address: ${order.deliveryAddress}`, 350, 190)
      .moveDown();

    doc.moveTo(50, 215).lineTo(550, 215).stroke();

    // Table Header
    let y = 230;
    doc
      .fontSize(10)
      .font('Helvetica-Bold')
      .text('Item Description', 50, y)
      .text('Unit Price (RWF)', 250, y, { width: 100, align: 'right' })
      .text('Qty', 370, y, { width: 50, align: 'right' })
      .text('Total (RWF)', 450, y, { width: 100, align: 'right' });

    doc.moveTo(50, 245).lineTo(550, 245).stroke();

    // Table Items
    y = 255;
    doc.font('Helvetica');
    order.items.forEach(item => {
      const itemTotal = parseFloat(item.price) * item.quantity;
      doc
        .text(item.product.name, 50, y)
        .text(parseFloat(item.price).toLocaleString(), 250, y, { width: 100, align: 'right' })
        .text(item.quantity.toString(), 370, y, { width: 50, align: 'right' })
        .text(itemTotal.toLocaleString(), 450, y, { width: 100, align: 'right' });
      y += 20;
    });

    doc.moveTo(50, y).lineTo(550, y).stroke();
    y += 15;

    // Summary block
    doc
      .font('Helvetica-Bold')
      .fontSize(12)
      .text('Grand Total:', 350, y)
      .text(`${parseFloat(order.totalAmount).toLocaleString()} RWF`, 450, y, { width: 100, align: 'right' });

    // Footer
    doc
      .fontSize(9)
      .font('Helvetica-Oblique')
      .text('Thank you for shopping at XM Bakeries Kigali! Murakoze cyane.', 50, 700, { align: 'center', width: 500 });

    doc.end();

  } catch (error) {
    next(error);
  }
};
