const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/', productController.getProducts);
router.get('/categories', productController.getCategories);
router.get('/:id', productController.getProductById);

// Protected routes (Admin & Inventory Manager)
router.post('/', protect, authorize('Admin', 'Inventory Manager'), productController.createProduct);
router.put('/:id', protect, authorize('Admin', 'Inventory Manager'), productController.updateProduct);
router.delete('/:id', protect, authorize('Admin'), productController.deleteProduct);

router.post('/categories', protect, authorize('Admin', 'Inventory Manager'), productController.createCategory);

module.exports = router;
