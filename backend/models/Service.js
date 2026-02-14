const mongoose = require('mongoose');

/**
 * Service Schema
 * Defines services offered by the business (printing, scanning, etc.)
 */
const ServiceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a service name'],
    unique: true,
    trim: true,
    maxlength: [100, 'Service name cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  price: {
    type: Number,
    required: [true, 'Please provide a price'],
    min: [0, 'Price cannot be negative']
  },
  unit: {
    type: String,
    default: 'unit',
    trim: true,
    maxlength: [20, 'Unit cannot exceed 20 characters']
  },
  category: {
    type: String,
    enum: ['printing', 'scanning', 'typing', 'design', 'internet', 'binding', 'lamination', 'photocopy', 'other'],
    default: 'other'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  icon: {
    type: String,
    trim: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Index for faster queries
ServiceSchema.index({ name: 1, isActive: 1 });
ServiceSchema.index({ category: 1 });

module.exports = mongoose.model('Service', ServiceSchema);
