const mongoose = require('mongoose');
const crypto = require('crypto');

/**
 * APIKey Schema
 * Manages API keys for third-party integrations
 */
const APIKeySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Please provide API key name'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  key: {
    type: String,
    required: true,
    unique: true
  },
  keyHash: {
    type: String,
    required: true
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  permissions: [
    {
      type: String,
      enum: ['read:all', 'write:all', 'read:transactions', 'write:transactions', 'read:reports', 'write:customers', 'read:customers']
    }
  ],
  isActive: {
    type: Boolean,
    default: true
  },
  lastUsed: {
    type: Date
  },
  expiresAt: {
    type: Date
  },
  ipWhitelist: [String],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('APIKey', APIKeySchema);
