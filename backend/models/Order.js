const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  totalAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00
  },
  status: {
    type: DataTypes.ENUM('Pending', 'Confirmed', 'Baking', 'Ready', 'Out for delivery', 'Delivered', 'Cancelled'),
    defaultValue: 'Pending',
    allowNull: false
  },
  paymentStatus: {
    type: DataTypes.ENUM('Unpaid', 'Paid'),
    defaultValue: 'Unpaid',
    allowNull: false
  },
  paymentMethod: {
    type: DataTypes.ENUM('Cash', 'Mobile Money', 'Card'),
    defaultValue: 'Cash',
    allowNull: false
  },
  deliveryAddress: {
    type: DataTypes.STRING,
    allowNull: true
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
});

module.exports = Order;
