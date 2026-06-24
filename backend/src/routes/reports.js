const router = require('express').Router();
const auth = require('../middleware/auth');
const c = require('../controllers/reportController');

router.use(auth);
router.get('/dashboard', c.dashboard);
router.get('/trade-by-country', c.tradeByCountry);
router.get('/monthly-trend', c.monthlyTrend);
router.get('/inventory', c.inventoryReport);
router.get('/customer-sales', c.customerSalesReport);

module.exports = router;
