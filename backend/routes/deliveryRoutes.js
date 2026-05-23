const express = require('express');
const router = express.Router();
const deliveryController = require('../controllers/deliveryController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/', protect, deliveryController.getDeliveries);

router.post(
  '/assign', 
  protect, 
  authorize('Admin', 'Sales Manager', 'Inventory Manager'), 
  deliveryController.assignDriver
);

router.get(
  '/drivers', 
  protect, 
  authorize('Admin', 'Sales Manager', 'Inventory Manager'), 
  deliveryController.getDrivers
);

router.put('/:id/status', protect, deliveryController.updateDeliveryStatus);

module.exports = router;
