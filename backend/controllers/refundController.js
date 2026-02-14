const Refund = require('../models/Refund');
const Transaction = require('../models/Transaction');
const Customer = require('../models/Customer');
const AuditLog = require('../models/AuditLog');

/**
 * @desc    Get all refunds
 * @route   GET /api/refunds
 * @access  Private
 */
exports.getRefunds = async (req, res, next) => {
  try {
    const { status, reason, startDate, endDate, sortBy = '-createdAt' } = req.query;
    let filter = {};

    if (status) filter.status = status;
    if (reason) filter.reason = reason;

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const refunds = await Refund.find(filter)
      .populate('transaction')
      .populate('customer')
      .populate('createdBy', 'name')
      .populate('approvedBy', 'name')
      .sort(sortBy)
      .lean();

    // Calculate summary
    const summary = await Refund.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalRefunds: { $sum: 1 },
          totalAmount: { $sum: '$refundAmount' },
          approvedAmount: {
            $sum: { $cond: [{ $eq: ['$status', 'approved'] }, '$refundAmount', 0] }
          },
          processedAmount: {
            $sum: { $cond: [{ $eq: ['$status', 'processed'] }, '$refundAmount', 0] }
          }
        }
      }
    ]);

    res.json({
      success: true,
      count: refunds.length,
      summary: summary[0] || { totalRefunds: 0, totalAmount: 0 },
      data: refunds
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single refund
 * @route   GET /api/refunds/:id
 * @access  Private
 */
exports.getRefund = async (req, res, next) => {
  try {
    const refund = await Refund.findById(req.params.id)
      .populate('transaction')
      .populate('customer')
      .populate('createdBy', 'name')
      .populate('approvedBy', 'name');

    if (!refund) {
      return res.status(404).json({
        success: false,
        message: 'Refund not found'
      });
    }

    res.json({
      success: true,
      data: refund
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create refund request
 * @route   POST /api/refunds
 * @access  Private
 */
exports.createRefund = async (req, res, next) => {
  try {
    const { transaction, refundAmount, reason, description, refundMethod } = req.body;

    if (!transaction || !refundAmount || !reason) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    const txn = await Transaction.findById(transaction);

    if (!txn) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    if (refundAmount > txn.total) {
      return res.status(400).json({
        success: false,
        message: 'Refund amount cannot exceed transaction total'
      });
    }

    const refund = await Refund.create({
      transaction,
      customer: txn.customer,
      customerName: txn.customerName,
      customerPhone: txn.customerPhone,
      originalAmount: txn.total,
      refundAmount,
      reason,
      description,
      refundMethod: refundMethod || 'cash',
      createdBy: req.user._id
    });

    // Audit log
    await AuditLog.create({
      action: 'create',
      entity: 'refund',
      entityId: refund._id,
      user: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      ipAddress: req.ip
    });

    res.status(201).json({
      success: true,
      message: 'Refund request created',
      data: refund
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Approve refund
 * @route   PUT /api/refunds/:id/approve
 * @access  Private/Admin
 */
exports.approveRefund = async (req, res, next) => {
  try {
    const refund = await Refund.findByIdAndUpdate(
      req.params.id,
      {
        status: 'approved',
        approvedBy: req.user._id,
        approvalDate: new Date()
      },
      { new: true }
    );

    if (!refund) {
      return res.status(404).json({
        success: false,
        message: 'Refund not found'
      });
    }

    // Audit log
    await AuditLog.create({
      action: 'update',
      entity: 'refund',
      entityId: refund._id,
      user: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      ipAddress: req.ip,
      changes: { status: 'approved' }
    });

    res.json({
      success: true,
      message: 'Refund approved',
      data: refund
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Process refund (mark as processed)
 * @route   PUT /api/refunds/:id/process
 * @access  Private/Admin
 */
exports.processRefund = async (req, res, next) => {
  try {
    const refund = await Refund.findByIdAndUpdate(
      req.params.id,
      {
        status: 'processed',
        processedDate: new Date()
      },
      { new: true }
    );

    if (!refund) {
      return res.status(404).json({
        success: false,
        message: 'Refund not found'
      });
    }

    // Update customer balance if applicable
    if (refund.customer && refund.refundMethod === 'credit_note') {
      await Customer.findByIdAndUpdate(
        refund.customer,
        { $inc: { loyaltyPoints: Math.round(refund.refundAmount) } }
      );
    }

    // Audit log
    await AuditLog.create({
      action: 'update',
      entity: 'refund',
      entityId: refund._id,
      user: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      ipAddress: req.ip,
      changes: { status: 'processed' }
    });

    res.json({
      success: true,
      message: 'Refund processed',
      data: refund
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reject refund
 * @route   PUT /api/refunds/:id/reject
 * @access  Private/Admin
 */
exports.rejectRefund = async (req, res, next) => {
  try {
    const { rejectionReason } = req.body;

    const refund = await Refund.findByIdAndUpdate(
      req.params.id,
      {
        status: 'rejected',
        rejectionReason
      },
      { new: true }
    );

    if (!refund) {
      return res.status(404).json({
        success: false,
        message: 'Refund not found'
      });
    }

    // Audit log
    await AuditLog.create({
      action: 'update',
      entity: 'refund',
      entityId: refund._id,
      user: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      ipAddress: req.ip,
      changes: { status: 'rejected' }
    });

    res.json({
      success: true,
      message: 'Refund rejected',
      data: refund
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete refund
 * @route   DELETE /api/refunds/:id
 * @access  Private/Admin
 */
exports.deleteRefund = async (req, res, next) => {
  try {
    const refund = await Refund.findByIdAndDelete(req.params.id);

    if (!refund) {
      return res.status(404).json({
        success: false,
        message: 'Refund not found'
      });
    }

    // Audit log
    await AuditLog.create({
      action: 'delete',
      entity: 'refund',
      entityId: refund._id,
      user: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      ipAddress: req.ip
    });

    res.json({
      success: true,
      message: 'Refund deleted'
    });
  } catch (error) {
    next(error);
  }
};
