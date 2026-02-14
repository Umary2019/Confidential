const express = require('express');
const router = express.Router();
const auditLogController = require('../controllers/auditLogController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication and admin access
router.use(protect);
router.use(authorize('admin'));

// Get all audit logs
router.get('/', auditLogController.getAuditLogs);

// Get audit log by ID
router.get('/:id', auditLogController.getAuditLog);

// Get user activity
router.get('/user/:userId', auditLogController.getUserActivity);

// Get activity summary
router.get('/summary/overview', auditLogController.getActivitySummary);

// Export audit logs
router.get('/export/csv', auditLogController.exportAuditLogs);

module.exports = router;
