const mongoose = require('mongoose');

/**
 * Expense Schema
 * Track business expenses
 */
const ExpenseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide expense title'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  category: {
    type: String,
    required: true,
    enum: ['rent', 'utilities', 'supplies', 'maintenance', 'salaries', 'marketing', 'equipment', 'other'],
    default: 'other'
  },
  amount: {
    type: Number,
    required: [true, 'Please provide amount'],
    min: [0, 'Amount cannot be negative']
  },
  vendor: {
    type: String,
    trim: true
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'transfer', 'card', 'check', 'other'],
    default: 'transfer'
  },
  receipt: {
    type: String,
    trim: true
  },
  expenseDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  approvalStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvalDate: {
    type: Date
  },
  approvalNotes: {
    type: String,
    trim: true
  },
  referencedExpense: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Expense'
  },
  tags: [String],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Index for queries
ExpenseSchema.index({ category: 1 });
ExpenseSchema.index({ expenseDate: -1 });
ExpenseSchema.index({ approvalStatus: 1 });
ExpenseSchema.index({ createdBy: 1 });

module.exports = mongoose.model('Expense', ExpenseSchema);
