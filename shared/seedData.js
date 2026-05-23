const seedData = {
  categories: [
    { name: 'Bread', description: 'Freshly baked artisanal and sandwich breads' },
    { name: 'Pastries', description: 'Sweet and savory traditional pastries' },
    { name: 'Cakes', description: 'Custom cakes for celebrations and daily slices' },
    { name: 'Cookies', description: 'Fresh cookies, biscuits, and snack bars' }
  ],
  suppliers: [
    {
      name: 'Kigali Flour Millers',
      contactPerson: 'Jean Luc Rutayisire',
      email: 'jean.luc@kflour.rw',
      phone: '+250 788 123 456',
      address: 'Nyabugogo Sector, Nyarugenge, Kigali'
    },
    {
      name: 'Rwanda Sugar Distributors',
      contactPerson: 'Marie Claire Uwineza',
      email: 'm.claire@rsugar.rw',
      phone: '+250 788 987 654',
      address: 'Gikondo Sector, Kicukiro, Kigali'
    },
    {
      name: 'Nyarugenge Dairy Ltd',
      contactPerson: 'Alphonse Mugisha',
      email: 'alphonse@ndairy.rw',
      phone: '+250 788 456 789',
      address: 'Muhima Sector, Nyarugenge, Kigali'
    }
  ],
  inventory: [
    { materialName: 'Wheat Flour', quantity: 250.00, unit: 'kg', thresholdQuantity: 50.00, supplierIndex: 0 },
    { materialName: 'White Sugar', quantity: 120.00, unit: 'kg', thresholdQuantity: 30.00, supplierIndex: 1 },
    { materialName: 'Baking Yeast', quantity: 8.00, unit: 'kg', thresholdQuantity: 2.00, supplierIndex: 0 },
    { materialName: 'Unsalted Butter', quantity: 12.00, unit: 'kg', thresholdQuantity: 15.00, supplierIndex: 2 }, // Low stock
    { materialName: 'Food Color (Red)', quantity: 0.50, unit: 'L', thresholdQuantity: 1.00, supplierIndex: 1 }  // Low stock
  ],
  products: [
    {
      name: 'Kigali Sweet Bread',
      description: 'Soft, sweet, and enriched white bread, a local Kigali favorite.',
      price: 1200.00,
      sku: 'PROD-BREAD-01',
      stockQuantity: 50,
      thresholdQuantity: 10,
      categoryIndex: 0,
      imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=600',
      expiryDays: 4
    },
    {
      name: 'Traditional Mandazi',
      description: 'Spiced African donuts, lightly sweetened with cardamom.',
      price: 200.00,
      sku: 'PROD-PAST-01',
      stockQuantity: 150,
      thresholdQuantity: 25,
      categoryIndex: 1,
      imageUrl: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&q=80&w=600',
      expiryDays: 2
    },
    {
      name: 'Beef Sambusa',
      description: 'Crispy triangle pastry filled with spiced minced beef and onions.',
      price: 500.00,
      sku: 'PROD-PAST-02',
      stockQuantity: 80,
      thresholdQuantity: 15,
      categoryIndex: 1,
      imageUrl: 'https://images.unsplash.com/photo-1601050690597-df056fb49785?auto=format&fit=crop&q=80&w=600',
      expiryDays: 1
    },
    {
      name: 'Chocolate Fudge Cake',
      description: 'Rich, multi-layered chocolate cake topped with chocolate buttercream.',
      price: 15000.00,
      sku: 'PROD-CAKE-01',
      stockQuantity: 8,
      thresholdQuantity: 3,
      categoryIndex: 2,
      imageUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=600',
      expiryDays: 5
    },
    {
      name: 'Banana Loaf Bread',
      description: 'Moist bread made with ripe local sweet bananas and a hint of vanilla.',
      price: 2500.00,
      sku: 'PROD-BREAD-02',
      stockQuantity: 15,
      thresholdQuantity: 5,
      categoryIndex: 0,
      imageUrl: 'https://images.unsplash.com/photo-1607958996333-41aef7caefaa?auto=format&fit=crop&q=80&w=600',
      expiryDays: 4
    },
    {
      name: 'Oatmeal Raisin Cookies',
      description: 'Chewy cookies packed with rolled oats, plump raisins, and cinnamon.',
      price: 800.00,
      sku: 'PROD-COOK-01',
      stockQuantity: 60,
      thresholdQuantity: 12,
      categoryIndex: 3,
      imageUrl: 'https://images.unsplash.com/photo-1558961312-503453e502c6?auto=format&fit=crop&q=80&w=600',
      expiryDays: 14
    }
  ],
  users: [
    {
      username: 'admin',
      email: 'admin@xmbakeries.rw',
      password: 'password123',
      role: 'Admin',
      phone: '+250 788 111 222',
      address: 'Kiyovu, Nyarugenge, Kigali'
    },
    {
      username: 'sales',
      email: 'sales@xmbakeries.rw',
      password: 'password123',
      role: 'Sales Manager',
      phone: '+250 788 333 444',
      address: 'Gitega, Nyarugenge, Kigali'
    },
    {
      username: 'inventory',
      email: 'inventory@xmbakeries.rw',
      password: 'password123',
      role: 'Inventory Manager',
      phone: '+250 788 555 666',
      address: 'Muhima, Nyarugenge, Kigali'
    },
    {
      username: 'driver',
      email: 'driver@xmbakeries.rw',
      password: 'password123',
      role: 'Delivery Staff',
      phone: '+250 788 777 888',
      address: 'Nyamirambo, Nyarugenge, Kigali'
    },
    {
      username: 'customer',
      email: 'customer@xmbakeries.rw',
      password: 'password123',
      role: 'Customer',
      phone: '+250 788 999 000',
      address: 'Nyakabanda, Nyarugenge, Kigali'
    }
  ]
};

module.exports = seedData;
