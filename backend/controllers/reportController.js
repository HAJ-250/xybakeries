const { Order, OrderItem, Product, Category, User, SalesLog, Inventory } = require('../models');
const { Op } = require('sequelize');
const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');

// Get Dashboard Analytics Summary
exports.getDashboardAnalytics = async (req, res, next) => {
  try {
    // 1. Total revenue
    const salesLogs = await SalesLog.findAll({
      where: { status: 'Completed' }
    });
    const totalRevenue = salesLogs.reduce((acc, log) => acc + parseFloat(log.amount), 0);

    // 2. Total orders
    const totalOrders = await Order.count();

    // 3. Active customers
    const activeCustomers = await User.count({ where: { role: 'Customer' } });

    // 4. Low stock count
    const inventory = await Inventory.findAll();
    const lowStockItems = inventory.filter(i => {
      const qty = parseFloat(i.quantity);
      const threshold = parseFloat(i.thresholdQuantity);
      return qty <= threshold;
    });

    // 5. Category distribution (Products per Category)
    const categories = await Category.findAll({
      include: [{ model: Product, as: 'products', attributes: ['id'] }]
    });
    const categoryDistribution = categories.map(cat => ({
      name: cat.name,
      value: cat.products.length
    }));

    // 6. Popular Products (Order counts)
    const orderItems = await OrderItem.findAll({
      include: [{ model: Product, as: 'product', attributes: ['id', 'name', 'price'] }]
    });

    const productSalesCount = {};
    orderItems.forEach(item => {
      if (item.product) {
        const prodId = item.product.id;
        if (!productSalesCount[prodId]) {
          productSalesCount[prodId] = {
            id: prodId,
            name: item.product.name,
            price: parseFloat(item.product.price),
            quantitySold: 0,
            revenueGenerated: 0
          };
        }
        productSalesCount[prodId].quantitySold += item.quantity;
        productSalesCount[prodId].revenueGenerated += parseFloat(item.price) * item.quantity;
      }
    });

    const popularProducts = Object.values(productSalesCount)
      .sort((a, b) => b.quantitySold - a.quantitySold)
      .slice(0, 5);

    // 7. Recent Sales Logs
    const recentSales = await SalesLog.findAll({
      limit: 5,
      order: [['transactionDate', 'DESC']],
      include: [{
        model: Order,
        as: 'order',
        include: [{ model: User, as: 'customer', attributes: ['username'] }]
      }]
    });

    // 8. Weekly Sales Trend (Last 7 days revenue)
    const last7DaysSales = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const startOfDay = new Date(date.setHours(0, 0, 0, 0));
      const endOfDay = new Date(date.setHours(23, 59, 59, 999));

      const dailyLogs = await SalesLog.findAll({
        where: {
          status: 'Completed',
          transactionDate: {
            [Op.between]: [startOfDay, endOfDay]
          }
        }
      });

      const dailyTotal = dailyLogs.reduce((acc, log) => acc + parseFloat(log.amount), 0);
      last7DaysSales.push({
        date: startOfDay.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' }),
        revenue: dailyTotal
      });
    }

    return res.json({
      success: true,
      summary: {
        totalRevenue,
        totalOrders,
        activeCustomers,
        lowStockCount: lowStockItems.length
      },
      categoryDistribution,
      popularProducts,
      recentSales,
      weeklySalesTrend: last7DaysSales
    });

  } catch (error) {
    next(error);
  }
};

// Export Sales Report to Excel
exports.exportSalesReportExcel = async (req, res, next) => {
  try {
    const sales = await SalesLog.findAll({
      include: [{
        model: Order,
        as: 'order',
        include: [{ model: User, as: 'customer', attributes: ['username', 'email'] }]
      }],
      order: [['transactionDate', 'DESC']]
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Sales Report');

    worksheet.columns = [
      { header: 'Sales Log ID', key: 'id', width: 15 },
      { header: 'Order ID', key: 'orderId', width: 12 },
      { header: 'Customer Name', key: 'customerName', width: 25 },
      { header: 'Customer Email', key: 'customerEmail', width: 30 },
      { header: 'Amount (RWF)', key: 'amount', width: 18 },
      { header: 'Payment Method', key: 'paymentMethod', width: 18 },
      { header: 'Transaction Date', key: 'date', width: 25 },
      { header: 'Status', key: 'status', width: 15 }
    ];

    sales.forEach(log => {
      worksheet.addRow({
        id: log.id,
        orderId: log.orderId,
        customerName: log.order?.customer?.username || 'Guest / POS',
        customerEmail: log.order?.customer?.email || 'N/A',
        amount: parseFloat(log.amount),
        paymentMethod: log.paymentMethod,
        date: new Date(log.transactionDate).toLocaleString(),
        status: log.status
      });
    });

    // Styling headers
    worksheet.getRow(1).font = { bold: true };

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=' + 'XM_Sales_Report_' + Date.now() + '.xlsx'
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    next(error);
  }
};

// Export Inventory Report to Excel
exports.exportInventoryReportExcel = async (req, res, next) => {
  try {
    const materials = await Inventory.findAll({
      include: [{ model: Supplier, as: 'supplier', attributes: ['name'] }]
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Inventory Status');

    worksheet.columns = [
      { header: 'Material ID', key: 'id', width: 15 },
      { header: 'Ingredient Name', key: 'name', width: 25 },
      { header: 'Stock Level', key: 'quantity', width: 15 },
      { header: 'Unit', key: 'unit', width: 10 },
      { header: 'Threshold Limit', key: 'threshold', width: 18 },
      { header: 'Supplier Name', key: 'supplier', width: 25 },
      { header: 'Status', key: 'status', width: 15 }
    ];

    materials.forEach(m => {
      worksheet.addRow({
        id: m.id,
        name: m.materialName,
        quantity: parseFloat(m.quantity),
        unit: m.unit,
        threshold: parseFloat(m.thresholdQuantity),
        supplier: m.supplier?.name || 'Local Store',
        status: m.status
      });
    });

    worksheet.getRow(1).font = { bold: true };

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=' + 'XM_Inventory_Report_' + Date.now() + '.xlsx'
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    next(error);
  }
};

// Export Sales Report PDF
exports.exportSalesReportPDF = async (req, res, next) => {
  try {
    const sales = await SalesLog.findAll({
      include: [{
        model: Order,
        as: 'order',
        include: [{ model: User, as: 'customer', attributes: ['username'] }]
      }],
      order: [['transactionDate', 'DESC']]
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=XM_Sales_Report.pdf');

    const doc = new PDFDocument({ margin: 50 });
    doc.pipe(res);

    doc
      .fillColor('#333333')
      .fontSize(20)
      .text('XM BAKERIES LTD - KIGALI', 50, 45)
      .fontSize(11)
      .text(`Executive Sales Analytics Report - Exported: ${new Date().toLocaleDateString()}`, 50, 70)
      .moveDown();

    doc.moveTo(50, 90).lineTo(550, 90).stroke();

    let totalVal = 0;
    sales.forEach(l => {
      if (l.status === 'Completed') totalVal += parseFloat(l.amount);
    });

    doc
      .fontSize(12)
      .text(`Total Records Extracted: ${sales.length}`, 50, 110)
      .text(`Accumulated Revenue: ${totalVal.toLocaleString()} RWF`, 300, 110)
      .moveDown(2);

    let y = 145;
    doc
      .fontSize(10)
      .font('Helvetica-Bold')
      .text('Log ID', 50, y)
      .text('Order ID', 100, y)
      .text('Customer', 160, y)
      .text('Method', 250, y)
      .text('Amount', 350, y, { width: 80, align: 'right' })
      .text('Status', 450, y, { width: 80, align: 'right' });

    doc.moveTo(50, 160).lineTo(550, 160).stroke();
    y = 175;
    doc.font('Helvetica');

    sales.slice(0, 20).forEach(log => { // limit to 20 for page overflow sanity
      doc
        .text(log.id.toString(), 50, y)
        .text(log.orderId.toString(), 100, y)
        .text(log.order?.customer?.username || 'POS Sales', 160, y)
        .text(log.paymentMethod, 250, y)
        .text(parseFloat(log.amount).toLocaleString(), 350, y, { width: 80, align: 'right' })
        .text(log.status, 450, y, { width: 80, align: 'right' });
      y += 20;
    });

    if (sales.length > 20) {
      doc
        .fontSize(9)
        .font('Helvetica-Oblique')
        .text(`... and ${sales.length - 20} more transaction logs omitted for formatting. Please extract full Excel report.`, 50, y + 10);
    }

    doc.end();
  } catch (error) {
    next(error);
  }
};
