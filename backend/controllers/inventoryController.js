const { Inventory, Supplier } = require('../models');
const { broadcastLowStock, emitNotification } = require('../services/socketService');

// Get all inventory materials
exports.getInventory = async (req, res, next) => {
  try {
    const materials = await Inventory.findAll({
      include: [{ model: Supplier, as: 'supplier', attributes: ['id', 'name', 'contactPerson', 'phone'] }],
      order: [['materialName', 'ASC']]
    });

    // Format output including virtual status
    const formatted = materials.map(m => {
      const plain = m.toJSON();
      plain.status = m.status; // include virtual property
      return plain;
    });

    return res.json({ success: true, count: formatted.length, inventory: formatted });
  } catch (error) {
    next(error);
  }
};

// Update material stock level (e.g., restocking or usage adjustments)
exports.updateStock = async (req, res, next) => {
  try {
    const { quantity, thresholdQuantity, supplierId } = req.body;
    const materialId = req.params.id;

    const material = await Inventory.findByPk(materialId);
    if (!material) {
      return res.status(404).json({ success: false, message: 'Material not found in inventory' });
    }

    if (quantity !== undefined) {
      material.quantity = parseFloat(quantity);
    }
    if (thresholdQuantity !== undefined) {
      material.thresholdQuantity = parseFloat(thresholdQuantity);
    }
    if (supplierId) {
      const supplier = await Supplier.findByPk(supplierId);
      if (!supplier) {
        return res.status(400).json({ success: false, message: 'Invalid Supplier ID' });
      }
      material.supplierId = supplierId;
    }

    await material.save();

    // Check if the update results in low stock warning
    const status = material.status; // get virtual property
    if (status === 'Low' || status === 'Out of Stock') {
      broadcastLowStock(
        material.materialName, 
        material.quantity, 
        material.unit, 
        material.thresholdQuantity
      );
      emitNotification(
        1, // Notify Admin/Manager (UserId: 1 as primary recipient, or staff channel)
        `Stock Warning: "${material.materialName}" is ${status.toLowerCase()} (${material.quantity} ${material.unit} remaining).`,
        'Stock'
      );
    }

    return res.json({ 
      success: true, 
      message: `Stock level updated for ${material.materialName}`, 
      material: {
        ...material.toJSON(),
        status
      }
    });
  } catch (error) {
    next(error);
  }
};

// Create new inventory item
exports.createInventoryItem = async (req, res, next) => {
  try {
    const { materialName, quantity, unit, thresholdQuantity, supplierId } = req.body;

    if (!materialName || !unit) {
      return res.status(400).json({ success: false, message: 'Material name and unit are required' });
    }

    const itemExists = await Inventory.findOne({ where: { materialName } });
    if (itemExists) {
      return res.status(400).json({ success: false, message: 'Material already exists in inventory' });
    }

    if (supplierId) {
      const supplier = await Supplier.findByPk(supplierId);
      if (!supplier) {
        return res.status(400).json({ success: false, message: 'Invalid Supplier ID' });
      }
    }

    const item = await Inventory.create({
      materialName,
      quantity: quantity || 0.00,
      unit,
      thresholdQuantity: thresholdQuantity || 5.00,
      supplierId: supplierId || null
    });

    return res.status(201).json({
      success: true,
      message: 'Inventory item created successfully',
      item: {
        ...item.toJSON(),
        status: item.status
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get all suppliers
exports.getSuppliers = async (req, res, next) => {
  try {
    const suppliers = await Supplier.findAll({
      order: [['name', 'ASC']]
    });
    return res.json({ success: true, count: suppliers.length, suppliers });
  } catch (error) {
    next(error);
  }
};

// Create new supplier
exports.createSupplier = async (req, res, next) => {
  try {
    const { name, contactPerson, email, phone, address } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Supplier name is required' });
    }

    const supplierExists = await Supplier.findOne({ where: { name } });
    if (supplierExists) {
      return res.status(400).json({ success: false, message: 'Supplier with this name already exists' });
    }

    const supplier = await Supplier.create({
      name,
      contactPerson,
      email,
      phone,
      address
    });

    return res.status(201).json({
      success: true,
      message: 'Supplier registered successfully',
      supplier
    });
  } catch (error) {
    next(error);
  }
};
