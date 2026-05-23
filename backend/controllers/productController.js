const { Product, Category, sequelize } = require('../models');
const { Op } = require('sequelize');

// Get all products (with filtering, searching, sorting, pagination)
exports.getProducts = async (req, res, next) => {
  try {
    const { 
      search, 
      categoryId, 
      minPrice, 
      maxPrice, 
      sortBy, 
      order, 
      page = 1, 
      limit = 10,
      stockFilter // 'low', 'outOfStock', 'all'
    } = req.query;

    const queryOptions = {
      where: {},
      include: [{ model: Category, as: 'category', attributes: ['id', 'name'] }],
      order: [],
      limit: parseInt(limit, 10),
      offset: (parseInt(page, 10) - 1) * parseInt(limit, 10)
    };

    // Search query
    if (search) {
      queryOptions.where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { sku: { [Op.like]: `%${search}%` } }
      ];
    }

    // Category filter
    if (categoryId) {
      queryOptions.where.categoryId = categoryId;
    }

    // Price range filters
    if (minPrice || maxPrice) {
      queryOptions.where.price = {};
      if (minPrice) queryOptions.where.price[Op.gte] = parseFloat(minPrice);
      if (maxPrice) queryOptions.where.price[Op.lte] = parseFloat(maxPrice);
    }

    // Stock levels filters
    if (stockFilter === 'low') {
      // Sequelize operation: stockQuantity <= thresholdQuantity AND stockQuantity > 0
      queryOptions.where.stockQuantity = {
        [Op.and]: [
          { [Op.lte]: sequelize.col('thresholdQuantity') },
          { [Op.gt]: 0 }
        ]
      };
    } else if (stockFilter === 'outOfStock') {
      queryOptions.where.stockQuantity = 0;
    }

    // Sorting
    if (sortBy) {
      const sortOrder = order && order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
      queryOptions.order.push([sortBy, sortOrder]);
    } else {
      queryOptions.order.push(['id', 'DESC']); // default sorting
    }

    const { count, rows } = await Product.findAndCountAll(queryOptions);

    return res.json({
      success: true,
      totalItems: count,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page, 10),
      products: rows
    });
  } catch (error) {
    next(error);
  }
};

// Get single product
exports.getProductById = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [{ model: Category, as: 'category' }]
    });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    return res.json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

// Create product
exports.createProduct = async (req, res, next) => {
  try {
    const { 
      name, 
      description, 
      price, 
      sku, 
      stockQuantity, 
      thresholdQuantity, 
      categoryId, 
      imageUrl, 
      expiryDate 
    } = req.body;

    // Check SKU unique
    const skuExists = await Product.findOne({ where: { sku } });
    if (skuExists) {
      return res.status(400).json({ success: false, message: 'Product with this SKU already exists' });
    }

    // Ensure category exists
    const category = await Category.findByPk(categoryId);
    if (!category) {
      return res.status(400).json({ success: false, message: 'Invalid Category ID' });
    }

    // Standard fallback image if none provided
    const defaultImage = 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=600';

    const product = await Product.create({
      name,
      description,
      price,
      sku,
      stockQuantity: stockQuantity || 0,
      thresholdQuantity: thresholdQuantity || 10,
      categoryId,
      imageUrl: imageUrl || defaultImage,
      expiryDate: expiryDate || null
    });

    return res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product
    });
  } catch (error) {
    next(error);
  }
};

// Update product
exports.updateProduct = async (req, res, next) => {
  try {
    const { 
      name, 
      description, 
      price, 
      sku, 
      stockQuantity, 
      thresholdQuantity, 
      categoryId, 
      imageUrl, 
      expiryDate 
    } = req.body;

    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    if (sku && sku !== product.sku) {
      const skuExists = await Product.findOne({ where: { sku } });
      if (skuExists) {
        return res.status(400).json({ success: false, message: 'Another product with this SKU already exists' });
      }
      product.sku = sku;
    }

    if (categoryId) {
      const category = await Category.findByPk(categoryId);
      if (!category) {
        return res.status(400).json({ success: false, message: 'Invalid Category ID' });
      }
      product.categoryId = categoryId;
    }

    product.name = name || product.name;
    product.description = description !== undefined ? description : product.description;
    product.price = price !== undefined ? price : product.price;
    product.stockQuantity = stockQuantity !== undefined ? stockQuantity : product.stockQuantity;
    product.thresholdQuantity = thresholdQuantity !== undefined ? thresholdQuantity : product.thresholdQuantity;
    product.imageUrl = imageUrl || product.imageUrl;
    product.expiryDate = expiryDate !== undefined ? expiryDate : product.expiryDate;

    await product.save();

    return res.json({
      success: true,
      message: 'Product updated successfully',
      product
    });
  } catch (error) {
    next(error);
  }
};

// Delete product
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    await product.destroy();

    return res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Get all categories
exports.getCategories = async (req, res, next) => {
  try {
    const categories = await Category.findAll({
      order: [['name', 'ASC']]
    });
    return res.json({ success: true, categories });
  } catch (error) {
    next(error);
  }
};

// Create category
exports.createCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }

    const categoryExists = await Category.findOne({ where: { name } });
    if (categoryExists) {
      return res.status(400).json({ success: false, message: 'Category already exists' });
    }

    const category = await Category.create({ name, description });

    return res.status(201).json({
      success: true,
      message: 'Category created successfully',
      category
    });
  } catch (error) {
    next(error);
  }
};
