const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get(
  '/analytics', 
  protect, 
  authorize('Admin', 'Sales Manager'), 
  reportController.getDashboardAnalytics
);

router.get(
  '/export/sales/excel', 
  protect, 
  authorize('Admin', 'Sales Manager'), 
  reportController.exportSalesReportExcel
);

router.get(
  '/export/inventory/excel', 
  protect, 
  authorize('Admin', 'Inventory Manager'), 
  reportController.exportInventoryReportExcel
);

router.get(
  '/export/sales/pdf', 
  protect, 
  authorize('Admin', 'Sales Manager'), 
  reportController.exportSalesReportPDF
);

module.exports = router;
