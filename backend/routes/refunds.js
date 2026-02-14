const express = require('express');
const router = express.Router();
const refundController = require('../controllers/refundController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// Get all refunds
router.get('/', refundController.getRefunds);

// Create refund
router.post('/', refundController.createRefund);

// Get single refund
router.get('/:id', refundController.getRefund);

// Approve refund (admin only)
router.put('/:id/approve', authorize('admin'), refundController.approveRefund);

// Process refund (admin only)
router.put('/:id/process', authorize('admin'), refundController.processRefund);

// Reject refund (admin only)
router.put('/:id/reject', authorize('admin'), refundController.rejectRefund);

// Delete refund (admin only)
router.delete('/:id', authorize('admin'), refundController.deleteRefund);

module.exports = router;
