const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.get('/admin', authorize('admin'), dashboardController.getAdminDashboard);
router.get('/analytics', authorize('admin'), dashboardController.getAnalytics);
router.get('/employee', authorize('employee', 'admin'), dashboardController.getEmployeeDashboard);

module.exports = router;

