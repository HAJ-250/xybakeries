const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect, authorize('Admin', 'Sales Manager'));

router.get('/', customerController.getCustomers);
router.get('/:id', customerController.getCustomerDetails);

module.exports = router;
