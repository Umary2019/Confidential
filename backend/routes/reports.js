const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getSummary,
  getDailyReport,
  exportPDF,
  exportCSV,
  generateTransactionReceipt,
  getRevenueTrends
} = require('../controllers/reportController');

// Routes - Admin only for analytics and reports
router.get('/summary', protect, authorize('admin'), getSummary);
router.get('/daily', protect, authorize('admin'), getDailyReport);
router.get('/trends', protect, authorize('admin'), getRevenueTrends);
router.get('/export/pdf', protect, authorize('admin'), exportPDF);
router.get('/export/csv', protect, authorize('admin'), exportCSV);
router.get('/receipt/:id', protect, generateTransactionReceipt);

module.exports = router;
