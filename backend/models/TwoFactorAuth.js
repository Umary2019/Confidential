const mongoose = require('mongoose');
const crypto = require('crypto');

/**
 * TwoFactorAuth Schema
 * Stores 2FA configuration for users
 */
const TwoFactorAuthSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  method: {
    type: String,
    enum: ['email', 'authenticator', 'sms'],
    default: 'email'
  },
  isEnabled: {
    type: Boolean,
    default: false
  },
  secret: {
    type: String,
    trim: true
  },
  backupCodes: [String],
  lastVerified: {
    type: Date
  },
  attempts: {
    type: Number,
    default: 0
  },
  blockedUntil: {
    type: Date
  },
  phone: {
    type: String,
    trim: true
  },
  enabledDate: {
    type: Date
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('TwoFactorAuth', TwoFactorAuthSchema);
