const router = require('express').Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/rbac');
const c = require('../controllers/inventoryController');

router.use(auth);

// Categories
router.get('/categories', c.listCategories);
router.post('/categories', authorize('ADMIN', 'MANAGER'), c.createCategory);
router.delete('/categories/:id', authorize('ADMIN', 'MANAGER'), c.deleteCategory);

// Products
router.get('/products', c.listProducts);
router.get('/products/:id', c.getProduct);
router.post('/products', authorize('ADMIN', 'MANAGER'), c.createProduct);
router.put('/products/:id', authorize('ADMIN', 'MANAGER'), c.updateProduct);
router.delete('/products/:id', authorize('ADMIN', 'MANAGER'), c.deleteProduct);
router.post('/products/:id/adjust', c.adjustStock);

// Logs
router.get('/logs', c.listLogs);

module.exports = router;
