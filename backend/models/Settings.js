const mongoose = require('mongoose');

/**
 * Settings Schema
 * Stores business configuration and customization
 */
const SettingsSchema = new mongoose.Schema({
  businessName: {
    type: String,
    required: true,
    default: 'Computer Business Center',
    trim: true
  },
  businessEmail: {
    type: String,
    trim: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please provide a valid email'
    ]
  },
  businessPhone: {
    type: String,
    trim: true
  },
  businessAddress: {
    type: String,
    trim: true
  },
  currency: {
    type: String,
    default: '₦',
    trim: true
  },
  currencyCode: {
    type: String,
    default: 'NGN',
    trim: true,
    uppercase: true
  },
  taxRate: {
    type: Number,
    default: 0,
    min: [0, 'Tax rate cannot be negative'],
    max: [100, 'Tax rate cannot exceed 100%']
  },
  logo: {
    type: String,
    trim: true
  },
  receiptFooter: {
    type: String,
    default: 'Thank you for your patronage!',
    trim: true,
    maxlength: [200, 'Receipt footer cannot exceed 200 characters']
  },
  socialMedia: {
    whatsapp: {
      type: String,
      trim: true
    },
    facebook: {
      type: String,
      trim: true
    },
    twitter: {
      type: String,
      trim: true
    },
    instagram: {
      type: String,
      trim: true
    }
  },
  theme: {
    primaryColor: {
      type: String,
      default: '#3B82F6'
    },
    secondaryColor: {
      type: String,
      default: '#10B981'
    }
  },
  features: {
    enableCustomerInfo: {
      type: Boolean,
      default: true
    },
    enableDiscount: {
      type: Boolean,
      default: true
    },
    printReceipt: {
      type: Boolean,
      default: true
    }
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Ensure only one settings document exists
SettingsSchema.statics.getSettings = async function() {
  let settings = await this.findOne();
  if (!settings) {
    settings = await this.create({});
  }
  return settings;
};

module.exports = mongoose.model('Settings', SettingsSchema);
