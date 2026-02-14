const AuditLog = require('../models/AuditLog');

/**
 * @desc    Get all audit logs
 * @route   GET /api/audit-logs
 * @access  Private/Admin
 */
exports.getAuditLogs = async (req, res, next) => {
  try {
    const { action, entity, user, startDate, endDate, limit = 50, page = 1 } = req.query;

    let filter = {};

    if (action) filter.action = action;
    if (entity) filter.entity = entity;
    if (user) filter.user = user;

    if (startDate || endDate) {
      filter.timestamp = {};
      if (startDate) filter.timestamp.$gte = new Date(startDate);
      if (endDate) filter.timestamp.$lte = new Date(endDate);
    }

    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      AuditLog.find(filter)
        .populate('user', 'name email')
        .sort('-timestamp')
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      AuditLog.countDocuments(filter)
    ]);

    res.json({
      success: true,
      count: logs.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: logs
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get audit log by ID
 * @route   GET /api/audit-logs/:id
 * @access  Private/Admin
 */
exports.getAuditLog = async (req, res, next) => {
  try {
    const log = await AuditLog.findById(req.params.id)
      .populate('user', 'name email');

    if (!log) {
      return res.status(404).json({
        success: false,
        message: 'Audit log not found'
      });
    }

    res.json({
      success: true,
      data: log
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user activity
 * @route   GET /api/audit-logs/user/:userId
 * @access  Private/Admin
 */
exports.getUserActivity = async (req, res, next) => {
  try {
    const { limit = 50, page = 1 } = req.query;
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      AuditLog.find({ user: req.params.userId })
        .sort('-timestamp')
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      AuditLog.countDocuments({ user: req.params.userId })
    ]);

    res.json({
      success: true,
      count: logs.length,
      total,
      data: logs
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get activity summary
 * @route   GET /api/audit-logs/summary
 * @access  Private/Admin
 */
exports.getActivitySummary = async (req, res, next) => {
  try {
    const { days = 7 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const [actionCounts, entityCounts, topUsers] = await Promise.all([
      AuditLog.aggregate([
        { $match: { timestamp: { $gte: startDate } } },
        { $group: { _id: '$action', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      AuditLog.aggregate([
        { $match: { timestamp: { $gte: startDate } } },
        { $group: { _id: '$entity', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      AuditLog.aggregate([
        { $match: { timestamp: { $gte: startDate } } },
        { $group: { _id: '$user', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
        { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'userInfo' } }
      ])
    ]);

    res.json({
      success: true,
      period: { days, startDate },
      data: {
        actionCounts,
        entityCounts,
        topUsers
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Export audit logs to CSV
 * @route   GET /api/audit-logs/export/csv
 * @access  Private/Admin
 */
exports.exportAuditLogs = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    let filter = {};
    if (startDate || endDate) {
      filter.timestamp = {};
      if (startDate) filter.timestamp.$gte = new Date(startDate);
      if (endDate) filter.timestamp.$lte = new Date(endDate);
    }

    const logs = await AuditLog.find(filter)
      .populate('user', 'name email')
      .sort('-timestamp')
      .lean();

    // Format for CSV
    const csvData = logs.map((log) => ({
      'Timestamp': new Date(log.timestamp).toLocaleString(),
      'Action': log.action,
      'Entity': log.entity,
      'User': log.userName,
      'Email': log.userEmail,
      'Status': log.status,
      'IP Address': log.ipAddress,
      'Message': log.errorMessage || '-'
    }));

    res.header('Content-Type', 'text/csv');
    res.header('Content-Disposition', 'attachment; filename=audit-logs.csv');

    // Convert to CSV string
    const headers = Object.keys(csvData[0] || {});
    const csvString = [
      headers.join(','),
      ...csvData.map((row) => headers.map((header) => `"${row[header] || ''}"`).join(','))
    ].join('\n');

    res.send(csvString);
  } catch (error) {
    next(error);
  }
};
