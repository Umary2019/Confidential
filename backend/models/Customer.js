const mongoose = require('mongoose');

/**
 * Customer Schema
 * Stores customer profiles and transaction history
 */
const CustomerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide customer name'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please provide a valid email'
    ]
  },
  phone: {
    type: String,
    trim: true,
    required: [true, 'Please provide phone number']
  },
  address: {
    type: String,
    trim: true
  },
  city: {
    type: String,
    trim: true
  },
  state: {
    type: String,
    trim: true
  },
  postalCode: {
    type: String,
    trim: true
  },
  loyaltyPoints: {
    type: Number,
    default: 0,
    min: [0, 'Points cannot be negative']
  },
  totalSpent: {
    type: Number,
    default: 0,
    min: [0, 'Total spent cannot be negative']
  },
  totalTransactions: {
    type: Number,
    default: 0,
    min: [0, 'Transaction count cannot be negative']
  },
  lastTransaction: {
    type: Date
  },
  registrationDate: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  },
  customerSegment: {
    type: String,
    enum: ['regular', 'bronze', 'silver', 'gold', 'platinum'],
    default: 'regular'
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  },
  preferredPaymentMethod: {
    type: String,
    enum: ['cash', 'transfer', 'card', 'other'],
    default: 'cash'
  }
}, {
  timestamps: true
});

// Index for faster queries
CustomerSchema.index({ phone: 1 });
CustomerSchema.index({ email: 1 });
CustomerSchema.index({ customerSegment: 1 });
CustomerSchema.index({ totalSpent: -1 });

module.exports = mongoose.model('Customer', CustomerSchema);
