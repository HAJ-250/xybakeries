const { 
  sequelize, 
  User, 
  Category, 
  Product, 
  Supplier, 
  Inventory 
} = require('../models');
const seedData = require('../../shared/seedData');

const seedDB = async () => {
  try {
    console.log('[Seeder] Starting database seeding process...');
    
    // Connect and reset tables
    await sequelize.sync({ force: true });
    console.log('[Seeder] Database synced (tables dropped and recreated).');

    // 1. Seed Categories
    console.log('[Seeder] Seeding categories...');
    const categories = await Category.bulkCreate(seedData.categories);
    console.log(`[Seeder] Seeded ${categories.length} categories.`);

    // 2. Seed Suppliers
    console.log('[Seeder] Seeding suppliers...');
    const suppliers = await Supplier.bulkCreate(seedData.suppliers);
    console.log(`[Seeder] Seeded ${suppliers.length} suppliers.`);

    // 3. Seed Inventory (Raw Materials)
    console.log('[Seeder] Seeding inventory materials...');
    const inventoryItems = seedData.inventory.map(item => {
      const supplierId = suppliers[item.supplierIndex].id;
      return {
        materialName: item.materialName,
        quantity: item.quantity,
        unit: item.unit,
        thresholdQuantity: item.thresholdQuantity,
        supplierId
      };
    });
    await Inventory.bulkCreate(inventoryItems);
    console.log(`[Seeder] Seeded ${inventoryItems.length} raw materials.`);

    // 4. Seed Products
    console.log('[Seeder] Seeding products...');
    const productItems = seedData.products.map(prod => {
      const categoryId = categories[prod.categoryIndex].id;
      const expiry = new Date();
      expiry.setDate(expiry.getDate() + prod.expiryDays);
      
      return {
        name: prod.name,
        description: prod.description,
        price: prod.price,
        sku: prod.sku,
        stockQuantity: prod.stockQuantity,
        thresholdQuantity: prod.thresholdQuantity,
        imageUrl: prod.imageUrl,
        expiryDate: expiry,
        categoryId
      };
    });
    await Product.bulkCreate(productItems);
    console.log(`[Seeder] Seeded ${productItems.length} products.`);

    // 5. Seed Users (Note: bulkCreate won't trigger beforeCreate hooks unless individualHooks: true is set!)
    console.log('[Seeder] Seeding users with roles...');
    const createdUsers = await User.bulkCreate(seedData.users, { individualHooks: true });
    console.log(`[Seeder] Seeded ${createdUsers.length} users successfully.`);

    console.log('\n======================================================');
    console.log('[Seeder] DATABASE SEEDING COMPLETED SUCCESSFULLY!');
    console.log('Use the following credentials to log in:');
    seedData.users.forEach(u => {
      console.log(`- Role: ${u.role.padEnd(20)} | Username: ${u.username.padEnd(10)} | Password: ${u.password}`);
    });
    console.log('======================================================\n');
    
  } catch (error) {
    console.error('[Seeder] Error during seeding:', error);
    process.exit(1);
  }
};

// If run directly
if (require.main === module) {
  seedDB().then(() => {
    sequelize.close();
  });
}

module.exports = seedDB;
