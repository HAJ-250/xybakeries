const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Inventory = sequelize.define('Inventory', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  materialName: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  quantity: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00
  },
  unit: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'kg' // e.g., kg, L, pcs
  },
  thresholdQuantity: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 5.00
  },
  status: {
    type: DataTypes.VIRTUAL,
    get() {
      const qty = parseFloat(this.getDataValue('quantity'));
      const threshold = parseFloat(this.getDataValue('thresholdQuantity'));
      if (qty <= 0) return 'Out of Stock';
      if (qty <= threshold) return 'Low';
      return 'In Stock';
    }
  }
});

module.exports = Inventory;
