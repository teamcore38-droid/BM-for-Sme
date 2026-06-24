const router = require('express').Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/rbac');
const c = require('../controllers/transactionController');

router.use(auth);

router.get('/documents', c.listDocuments);
router.get('/documents/:docId/download', c.downloadDocument);
router.delete('/documents/:docId', authorize('ADMIN', 'MANAGER'), c.deleteDocument);

router.get('/', c.list);
router.get('/:id', c.get);
router.post('/', authorize('ADMIN', 'MANAGER', 'STAFF'), c.create);
router.put('/:id', authorize('ADMIN', 'MANAGER'), c.update);
router.put('/:id/status', c.updateStatus);
router.delete('/:id', authorize('ADMIN', 'MANAGER'), c.remove);
router.post('/:id/documents', c.generateDocument);

module.exports = router;
