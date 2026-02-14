const mongoose = require('mongoose');

/**
 * Inventory Schema
 * Tracks inventory/supplies for the business
 */
const InventorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide inventory item name'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  category: {
    type: String,
    required: true,
    enum: ['supplies', 'equipment', 'maintenance', 'other'],
    default: 'supplies'
  },
  quantity: {
    type: Number,
    required: [true, 'Please provide quantity'],
    min: [0, 'Quantity cannot be negative']
  },
  unit: {
    type: String,
    default: 'units',
    trim: true
  },
  minStockLevel: {
    type: Number,
    required: true,
    min: [0, 'Min stock level cannot be negative']
  },
  costPerUnit: {
    type: Number,
    required: true,
    min: [0, 'Cost cannot be negative']
  },
  totalCost: {
    type: Number,
    default: 0
  },
  supplier: {
    name: String,
    email: String,
    phone: String,
    address: String
  },
  lastRestockDate: {
    type: Date
  },
  expiryDate: {
    type: Date
  },
  location: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['in_stock', 'low_stock', 'out_of_stock', 'on_order'],
    default: 'in_stock'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Auto-calculate total cost
InventorySchema.pre('save', function(next) {
  this.totalCost = this.quantity * this.costPerUnit;
  
  // Update status based on quantity
  if (this.quantity === 0) {
    this.status = 'out_of_stock';
  } else if (this.quantity <= this.minStockLevel) {
    this.status = 'low_stock';
  } else {
    this.status = 'in_stock';
  }
  next();
});

// Index for queries
InventorySchema.index({ name: 1 });
InventorySchema.index({ category: 1 });
InventorySchema.index({ status: 1 });

module.exports = mongoose.model('Inventory', InventorySchema);
