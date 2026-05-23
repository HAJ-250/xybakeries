const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const SalesLog = sequelize.define('SalesLog', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  transactionDate: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    allowNull: false
  },
  paymentMethod: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'Cash'
  },
  status: {
    type: DataTypes.ENUM('Completed', 'Refunded'),
    defaultValue: 'Completed',
    allowNull: false
  }
});

module.exports = SalesLog;
