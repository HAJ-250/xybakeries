const { Delivery, Order, User } = require('../models');
const { emitOrderStatus, emitNotification } = require('../services/socketService');

// Assign Driver
exports.assignDriver = async (req, res, next) => {
  try {
    const { orderId, driverId, estimatedDeliveryMinutes = 45 } = req.body;

    // Verify order exists
    const order = await Order.findByPk(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Verify driver exists and has Delivery Staff role
    const driver = await User.findByPk(driverId);
    if (!driver || driver.role !== 'Delivery Staff') {
      return res.status(400).json({ success: false, message: 'Driver must be a valid Delivery Staff member' });
    }

    // Check if delivery already exists for this order
    let delivery = await Delivery.findOne({ where: { orderId } });

    const estTime = new Date();
    estTime.setMinutes(estTime.getMinutes() + estimatedDeliveryMinutes);

    if (delivery) {
      // Reassign driver
      delivery.driverId = driverId;
      delivery.status = 'Assigned';
      delivery.estimatedDeliveryTime = estTime;
      await delivery.save();
    } else {
      // Create new delivery record
      delivery = await Delivery.create({
        orderId,
        driverId,
        status: 'Assigned',
        estimatedDeliveryTime: estTime
      });
    }

    // Update order status to Confirmed or Ready if it wasn't already
    if (order.status === 'Pending') {
      order.status = 'Confirmed';
      await order.save();
    }

    emitNotification(driverId, `New delivery assignment: Order #${orderId}`, 'Order');
    emitOrderStatus(orderId, order.status, { deliveryStatus: 'Assigned', driverId });

    return res.json({
      success: true,
      message: `Driver "${driver.username}" assigned to Order #${orderId}`,
      delivery
    });
  } catch (error) {
    next(error);
  }
};

// Get deliveries
exports.getDeliveries = async (req, res, next) => {
  try {
    const where = {};

    // If driver, only show their assignments
    if (req.user.role === 'Delivery Staff') {
      where.driverId = req.user.id;
    }

    const deliveries = await Delivery.findAll({
      where,
      include: [
        { 
          model: Order, 
          as: 'order',
          include: [{ model: User, as: 'customer', attributes: ['username', 'phone', 'address'] }]
        },
        { model: User, as: 'driver', attributes: ['id', 'username', 'phone'] }
      ],
      order: [['id', 'DESC']]
    });

    return res.json({ success: true, count: deliveries.length, deliveries });
  } catch (error) {
    next(error);
  }
};

// Update delivery status (Assigned, Picked Up, In Transit, Delivered, Failed)
exports.updateDeliveryStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const deliveryId = req.params.id;

    const delivery = await Delivery.findByPk(deliveryId, {
      include: [{ model: Order, as: 'order' }]
    });

    if (!delivery) {
      return res.status(404).json({ success: false, message: 'Delivery record not found' });
    }

    // Access control: only assigned driver or admin can update status
    if (req.user.role === 'Delivery Staff' && delivery.driverId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Unauthorized: You are not assigned to this delivery' });
    }

    delivery.status = status;

    if (status === 'In Transit') {
      // Automatically advance Order status
      delivery.order.status = 'Out for delivery';
      await delivery.order.save();
    } else if (status === 'Delivered') {
      // Complete delivery metrics
      delivery.deliveredAt = new Date();
      delivery.order.status = 'Delivered';
      delivery.order.paymentStatus = 'Paid'; // assume cash paid on delivery if not already paid
      await delivery.order.save();
    } else if (status === 'Failed') {
      // Flag order
      delivery.order.status = 'Ready'; // put back to ready to make it assignable again
      await delivery.order.save();
    }

    await delivery.save();

    // Notify sockets
    emitOrderStatus(delivery.orderId, delivery.order.status, { 
      deliveryId: delivery.id, 
      deliveryStatus: status 
    });

    emitNotification(
      delivery.order.customerId, 
      `Delivery update for Order #${delivery.orderId}: Status is now "${status}"`, 
      'Order'
    );

    return res.json({
      success: true,
      message: `Delivery status updated to ${status}`,
      delivery
    });
  } catch (error) {
    next(error);
  }
};

// Get all drivers (Delivery Staff)
exports.getDrivers = async (req, res, next) => {
  try {
    const drivers = await User.findAll({
      where: { role: 'Delivery Staff' },
      attributes: ['id', 'username', 'email', 'phone']
    });
    return res.json({ success: true, count: drivers.length, drivers });
  } catch (error) {
    next(error);
  }
};
