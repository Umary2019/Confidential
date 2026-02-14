const Expense = require('../models/Expense');
const AuditLog = require('../models/AuditLog');

/**
 * @desc    Get all expenses
 * @route   GET /api/expenses
 * @access  Private
 */
exports.getExpenses = async (req, res, next) => {
  try {
    const { category, approvalStatus, startDate, endDate, sortBy = '-expenseDate' } = req.query;
    let filter = {};

    if (category) filter.category = category;
    if (approvalStatus) filter.approvalStatus = approvalStatus;

    if (startDate || endDate) {
      filter.expenseDate = {};
      if (startDate) filter.expenseDate.$gte = new Date(startDate);
      if (endDate) filter.expenseDate.$lte = new Date(endDate);
    }

    const expenses = await Expense.find(filter)
      .populate('createdBy', 'name email')
      .populate('approvedBy', 'name email')
      .sort(sortBy)
      .lean();

    // Calculate summary
    const summary = await Expense.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalExpenses: { $sum: 1 },
          totalAmount: { $sum: '$amount' },
          approvedAmount: {
            $sum: { $cond: [{ $eq: ['$approvalStatus', 'approved'] }, '$amount', 0] }
          },
          pendingAmount: {
            $sum: { $cond: [{ $eq: ['$approvalStatus', 'pending'] }, '$amount', 0] }
          }
        }
      }
    ]);

    res.json({
      success: true,
      count: expenses.length,
      summary: summary[0] || { totalExpenses: 0, totalAmount: 0, approvedAmount: 0, pendingAmount: 0 },
      data: expenses
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single expense
 * @route   GET /api/expenses/:id
 * @access  Private
 */
exports.getExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('approvedBy', 'name email');

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }

    res.json({
      success: true,
      data: expense
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create expense
 * @route   POST /api/expenses
 * @access  Private
 */
exports.createExpense = async (req, res, next) => {
  try {
    const { title, description, category, amount, vendor, paymentMethod, expenseDate, receipt, tags } = req.body;

    if (!title || !category || !amount || !expenseDate) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    const expense = await Expense.create({
      title,
      description,
      category,
      amount,
      vendor,
      paymentMethod,
      expenseDate: new Date(expenseDate),
      receipt,
      tags,
      createdBy: req.user._id,
      approvalStatus: 'pending'
    });

    // Audit log
    await AuditLog.create({
      action: 'create',
      entity: 'expense',
      entityId: expense._id,
      user: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      ipAddress: req.ip
    });

    res.status(201).json({
      success: true,
      message: 'Expense created',
      data: expense
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update expense
 * @route   PUT /api/expenses/:id
 * @access  Private
 */
exports.updateExpense = async (req, res, next) => {
  try {
    let expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }

    // Prevent updating approved expenses
    if (expense.approvalStatus === 'approved') {
      return res.status(400).json({
        success: false,
        message: 'Cannot update approved expense'
      });
    }

    const oldData = expense.toObject();
    Object.assign(expense, req.body);
    await expense.save();

    // Audit log
    await AuditLog.create({
      action: 'update',
      entity: 'expense',
      entityId: expense._id,
      user: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      ipAddress: req.ip,
      changes: { before: oldData, after: expense.toObject() }
    });

    res.json({
      success: true,
      message: 'Expense updated',
      data: expense
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Approve expense
 * @route   PUT /api/expenses/:id/approve
 * @access  Private/Admin
 */
exports.approveExpense = async (req, res, next) => {
  try {
    const { approvalNotes } = req.body;

    const expense = await Expense.findByIdAndUpdate(
      req.params.id,
      {
        approvalStatus: 'approved',
        approvedBy: req.user._id,
        approvalDate: new Date(),
        approvalNotes
      },
      { new: true }
    );

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }

    // Audit log
    await AuditLog.create({
      action: 'update',
      entity: 'expense',
      entityId: expense._id,
      user: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      ipAddress: req.ip,
      changes: { approvalStatus: 'approved' }
    });

    res.json({
      success: true,
      message: 'Expense approved',
      data: expense
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reject expense
 * @route   PUT /api/expenses/:id/reject
 * @access  Private/Admin
 */
exports.rejectExpense = async (req, res, next) => {
  try {
    const { approvalNotes } = req.body;

    const expense = await Expense.findByIdAndUpdate(
      req.params.id,
      {
        approvalStatus: 'rejected',
        approvedBy: req.user._id,
        approvalDate: new Date(),
        approvalNotes
      },
      { new: true }
    );

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }

    // Audit log
    await AuditLog.create({
      action: 'update',
      entity: 'expense',
      entityId: expense._id,
      user: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      ipAddress: req.ip,
      changes: { approvalStatus: 'rejected' }
    });

    res.json({
      success: true,
      message: 'Expense rejected',
      data: expense
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete expense
 * @route   DELETE /api/expenses/:id
 * @access  Private/Admin
 */
exports.deleteExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findByIdAndDelete(req.params.id);

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }

    // Audit log
    await AuditLog.create({
      action: 'delete',
      entity: 'expense',
      entityId: expense._id,
      user: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      ipAddress: req.ip
    });

    res.json({
      success: true,
      message: 'Expense deleted'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get expense statistics
 * @route   GET /api/expenses/stats/overview
 * @access  Private
 */
exports.getExpenseStats = async (req, res, next) => {
  try {
    const stats = await Expense.aggregate([
      {
        $facet: {
          byCategory: [
            { $group: { _id: '$category', count: { $sum: 1 }, total: { $sum: '$amount' } } }
          ],
          byStatus: [
            { $group: { _id: '$approvalStatus', count: { $sum: 1 }, total: { $sum: '$amount' } } }
          ],
          byMonth: [
            {
              $group: {
                _id: { $dateToString: { format: '%Y-%m', date: '$expenseDate' } },
                total: { $sum: '$amount' }
              }
            },
            { $sort: { _id: 1 } }
          ]
        }
      }
    ]);

    res.json({
      success: true,
      data: stats[0]
    });
  } catch (error) {
    next(error);
  }
};
