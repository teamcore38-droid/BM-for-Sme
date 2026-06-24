const router = require('express').Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/rbac');
const c = require('../controllers/supplierController');

router.use(auth);

router.get('/', c.list);
router.get('/orders', c.listPOs);
router.post('/orders', authorize('ADMIN', 'MANAGER'), c.createPO);
router.put('/orders/:id/status', authorize('ADMIN', 'MANAGER'), c.updatePOStatus);
router.delete('/orders/:id', authorize('ADMIN', 'MANAGER'), c.deletePO);
router.get('/:id', c.get);
router.post('/', authorize('ADMIN', 'MANAGER'), c.create);
router.put('/:id', authorize('ADMIN', 'MANAGER'), c.update);
router.delete('/:id', authorize('ADMIN', 'MANAGER'), c.remove);

module.exports = router;
