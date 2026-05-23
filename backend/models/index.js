const { sequelize } = require('../config/db');
const User = require('./User');
const Category = require('./Category');
const Product = require('./Product');
const Order = require('./Order');
const OrderItem = require('./OrderItem');
const Inventory = require('./Inventory');
const Supplier = require('./Supplier');
const Delivery = require('./Delivery');
const Notification = require('./Notification');
const SalesLog = require('./SalesLog');

// 1. User & Order (Customer orders)
User.hasMany(Order, { foreignKey: 'customerId', as: 'orders' });
Order.belongsTo(User, { foreignKey: 'customerId', as: 'customer' });

// 2. Category & Product
Category.hasMany(Product, { foreignKey: 'categoryId', as: 'products' });
Product.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });

// 3. Order & OrderItem
Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'items', onDelete: 'CASCADE' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });

// 4. Product & OrderItem
Product.hasMany(OrderItem, { foreignKey: 'productId' });
OrderItem.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

// 5. Supplier & Inventory
Supplier.hasMany(Inventory, { foreignKey: 'supplierId', as: 'materials' });
Inventory.belongsTo(Supplier, { foreignKey: 'supplierId', as: 'supplier' });

// 6. Order & Delivery (One-to-One / One-to-Many fallback)
Order.hasOne(Delivery, { foreignKey: 'orderId', as: 'delivery', onDelete: 'CASCADE' });
Delivery.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });

// 7. User & Delivery (Driver assignments)
User.hasMany(Delivery, { foreignKey: 'driverId', as: 'driverDeliveries' });
Delivery.belongsTo(User, { foreignKey: 'driverId', as: 'driver' });

// 8. User & Notification
User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// 9. Order & SalesLog
Order.hasMany(SalesLog, { foreignKey: 'orderId', as: 'salesLogs' });
SalesLog.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });

module.exports = {
  sequelize,
  User,
  Category,
  Product,
  Order,
  OrderItem,
  Inventory,
  Supplier,
  Delivery,
  Notification,
  SalesLog
};
