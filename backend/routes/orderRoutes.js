const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.post('/', protect, orderController.createOrder);
router.get('/', protect, orderController.getOrders);
router.get('/:id', protect, orderController.getOrderById);

// Staff-only status updates
router.put(
  '/:id/status', 
  protect, 
  authorize('Admin', 'Sales Manager', 'Inventory Manager', 'Delivery Staff'), 
  orderController.updateOrderStatus
);

// Download PDF Invoice
router.get('/:id/invoice', protect, orderController.downloadInvoice);

module.exports = router;
