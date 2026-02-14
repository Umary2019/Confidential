const express = require('express');
const router = express.Router();
const invoiceController = require('../controllers/invoiceController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// Get stats
router.get('/stats/overview', invoiceController.getInvoiceStats);

// Get all invoices
router.get('/', invoiceController.getInvoices);

// Create invoice
router.post('/', invoiceController.createInvoice);

// Get single invoice
router.get('/:id', invoiceController.getInvoice);

// Update invoice
router.put('/:id', invoiceController.updateInvoice);

// Send invoice
router.post('/:id/send', invoiceController.sendInvoice);

// Mark as paid
router.post('/:id/mark-paid', invoiceController.markInvoicePaid);

// Delete invoice (admin only)
router.delete('/:id', authorize('admin'), invoiceController.deleteInvoice);

module.exports = router;
