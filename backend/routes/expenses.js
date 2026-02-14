const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/expenseController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// Get stats
router.get('/stats/overview', expenseController.getExpenseStats);

// Get all expenses
router.get('/', expenseController.getExpenses);

// Create expense
router.post('/', expenseController.createExpense);

// Get single expense
router.get('/:id', expenseController.getExpense);

// Update expense
router.put('/:id', expenseController.updateExpense);

// Approve expense (admin only)
router.put('/:id/approve', authorize('admin'), expenseController.approveExpense);

// Reject expense (admin only)
router.put('/:id/reject', authorize('admin'), expenseController.rejectExpense);

// Delete expense (admin only)
router.delete('/:id', authorize('admin'), expenseController.deleteExpense);

module.exports = router;
