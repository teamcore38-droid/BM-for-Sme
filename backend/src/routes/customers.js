const router = require('express').Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/rbac');
const c = require('../controllers/customerController');

router.use(auth);

// Sales orders
router.get('/orders', c.listSOs);
router.post('/orders', authorize('ADMIN', 'MANAGER', 'STAFF'), c.createSO);
router.put('/orders/:id/status', authorize('ADMIN', 'MANAGER'), c.updateSOStatus);
router.delete('/orders/:id', authorize('ADMIN', 'MANAGER'), c.deleteSO);

// Invoices
router.get('/invoices', c.listInvoices);
router.post('/invoices', authorize('ADMIN', 'MANAGER'), c.createInvoice);
router.put('/invoices/:id/payment', authorize('ADMIN', 'MANAGER'), c.recordPayment);

// Customers
router.get('/', c.list);
router.get('/:id', c.get);
router.post('/', authorize('ADMIN', 'MANAGER'), c.create);
router.put('/:id', authorize('ADMIN', 'MANAGER'), c.update);
router.delete('/:id', authorize('ADMIN', 'MANAGER'), c.remove);
router.post('/:id/communications', c.addCommunication);

module.exports = router;
