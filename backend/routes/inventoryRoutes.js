const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Only Admin and Inventory Manager can manage raw materials and suppliers
router.use(protect, authorize('Admin', 'Inventory Manager'));

router.get('/', inventoryController.getInventory);
router.post('/', inventoryController.createInventoryItem);
router.put('/:id', inventoryController.updateStock);

router.get('/suppliers', inventoryController.getSuppliers);
router.post('/suppliers', inventoryController.createSupplier);

module.exports = router;
