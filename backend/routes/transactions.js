const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validator');
const { protect, authorize } = require('../middleware/auth');
const {
  getTransactions,
  getTransaction,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getTodayTransactions
} = require('../controllers/transactionController');

// Validation rules
const transactionValidation = [
  body('items').isArray({ min: 1 }).withMessage('At least one service is required'),
  body('items.*.service').notEmpty().withMessage('Service ID is required'),
  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('Quantity must be at least 1'),
  body('paymentMethod')
    .optional()
    .isIn(['cash', 'transfer', 'card', 'other'])
    .withMessage('Invalid payment method'),
  body('discount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Discount must be a positive number')
];

// Routes
router.get('/', protect, getTransactions);
router.get('/today', protect, getTodayTransactions);
router.get('/:id', protect, getTransaction);
router.post('/', protect, transactionValidation, validate, createTransaction);
router.put('/:id', protect, authorize('admin'), updateTransaction);
router.delete('/:id', protect, authorize('admin'), deleteTransaction);

module.exports = router;
