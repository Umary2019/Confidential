const mongoose = require('mongoose');

/**
 * AuditLog Schema
 * Tracks all user actions for compliance and monitoring
 */
const AuditLogSchema = new mongoose.Schema({
  action: {
    type: String,
    required: true,
    enum: ['create', 'read', 'update', 'delete', 'export', 'import', 'login', 'logout', 'password_change', 'email_sent']
  },
  entity: {
    type: String,
    required: true,
    enum: ['user', 'service', 'transaction', 'customer', 'settings', 'inventory', 'invoice', 'expense', 'auth']
  },
  entityId: {
    type: mongoose.Schema.Types.ObjectId,
    required: false
  },
  changes: {
    type: mongoose.Schema.Types.Object,
    default: {}
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  userName: {
    type: String,
    trim: true
  },
  userEmail: {
    type: String,
    trim: true
  },
  ipAddress: {
    type: String,
    trim: true
  },
  userAgent: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['success', 'failure'],
    default: 'success'
  },
  errorMessage: {
    type: String,
    trim: true
  },
  metadata: {
    type: mongoose.Schema.Types.Object,
    default: {}
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  }
});

// Index for efficient querying
AuditLogSchema.index({ user: 1, timestamp: -1 });
AuditLogSchema.index({ action: 1, entity: 1 });
AuditLogSchema.index({ timestamp: -1 });

module.exports = mongoose.model('AuditLog', AuditLogSchema);
