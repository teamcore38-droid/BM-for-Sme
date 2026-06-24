const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const authorize = require('../middleware/rbac');
const c = require('../controllers/authController');

router.post('/register',
  [body('name').notEmpty(), body('email').isEmail(), body('password').isLength({ min: 6 })],
  validate, c.register);

router.post('/login',
  [body('email').isEmail(), body('password').notEmpty()],
  validate, c.login);

router.get('/me', auth, c.me);

// User management (admin only)
router.get('/users', auth, authorize('ADMIN'), c.listUsers);
router.put('/users/:id', auth, authorize('ADMIN'), c.updateUser);
router.delete('/users/:id', auth, authorize('ADMIN'), c.deleteUser);

module.exports = router;
