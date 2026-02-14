const mongoose = require('mongoose');

/**
 * Refund Schema
 * Manages refunds and transaction reversals
 */
const RefundSchema = new mongoose.Schema({
  refundNumber: {
    type: String,
    unique: true,
    required: true
  },
  transaction: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Transaction',
    required: true
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer'
  },
  customerName: String,
  customerPhone: String,
  originalAmount: {
    type: Number,
    required: true,
    min: [0, 'Amount cannot be negative']
  },
  refundAmount: {
    type: Number,
    required: true,
    min: [0, 'Refund amount cannot be negative']
  },
  reason: {
    type: String,
    required: true,
    enum: ['customer_request', 'cancelled_service', 'payment_error', 'overcharge', 'other'],
    default: 'customer_request'
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  refundMethod: {
    type: String,
    enum: ['cash', 'transfer', 'credit_note', 'other'],
    default: 'cash'
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'processed', 'rejected'],
    default: 'pending'
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvalDate: Date,
  processedDate: Date,
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  },
  rejectionReason: String,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Auto-generate refund number
RefundSchema.pre('save', async function(next) {
  if (!this.refundNumber) {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const count = await mongoose.model('Refund').countDocuments();
    this.refundNumber = `REF-${year}${month}${day}-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

// Index for queries
RefundSchema.index({ transaction: 1 });
RefundSchema.index({ status: 1 });
RefundSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Refund', RefundSchema);
