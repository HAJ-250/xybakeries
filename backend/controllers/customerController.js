const { User, Order } = require('../models');

// Get all customers (restricted to Admin/Sales)
exports.getCustomers = async (req, res, next) => {
  try {
    const customers = await User.findAll({
      where: { role: 'Customer' },
      attributes: ['id', 'username', 'email', 'phone', 'address', 'createdAt'],
      order: [['username', 'ASC']]
    });

    return res.json({ success: true, count: customers.length, customers });
  } catch (error) {
    next(error);
  }
};

// Get specific customer with order stats
exports.getCustomerDetails = async (req, res, next) => {
  try {
    const customer = await User.findOne({
      where: { id: req.params.id, role: 'Customer' },
      attributes: ['id', 'username', 'email', 'phone', 'address', 'createdAt']
    });

    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    const orders = await Order.findAll({
      where: { customerId: customer.id },
      order: [['id', 'DESC']]
    });

    return res.json({ success: true, customer, orders });
  } catch (error) {
    next(error);
  }
};
