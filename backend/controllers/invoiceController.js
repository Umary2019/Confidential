const Invoice = require('../models/Invoice');
const Transaction = require('../models/Transaction');
const AuditLog = require('../models/AuditLog');
const { sendInvoiceEmail } = require('../utils/emailService');

/**
 * @desc    Get all invoices
 * @route   GET /api/invoices
 * @access  Private
 */
exports.getInvoices = async (req, res, next) => {
  try {
    const { status, customer, startDate, endDate, sortBy = '-issueDate' } = req.query;
    let filter = {};

    if (status) filter.status = status;
    if (customer) filter.customer = customer;

    if (startDate || endDate) {
      filter.issueDate = {};
      if (startDate) filter.issueDate.$gte = new Date(startDate);
      if (endDate) filter.issueDate.$lte = new Date(endDate);
    }

    const invoices = await Invoice.find(filter)
      .populate('customer')
      .populate('transaction')
      .sort(sortBy)
      .lean();

    res.json({
      success: true,
      count: invoices.length,
      data: invoices
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single invoice
 * @route   GET /api/invoices/:id
 * @access  Private
 */
exports.getInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('customer')
      .populate('transaction');

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      });
    }

    res.json({
      success: true,
      data: invoice
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create invoice from transaction
 * @route   POST /api/invoices
 * @access  Private
 */
exports.createInvoice = async (req, res, next) => {
  try {
    const { transaction, customer, customerName, customerEmail, customerPhone, dueDate, notes } = req.body;

    if (!transaction || !customerName) {
      return res.status(400).json({
        success: false,
        message: 'Transaction and customer name are required'
      });
    }

    const txn = await Transaction.findById(transaction);

    if (!txn) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    const invoice = await Invoice.create({
      transaction,
      customer,
      customerName,
      customerEmail,
      customerPhone,
      items: txn.items,
      subtotal: txn.subtotal,
      tax: Math.round((txn.subtotal * 0.1) * 100) / 100, // 10% tax default
      discount: txn.discount,
      total: txn.total + Math.round((txn.subtotal * 0.1) * 100) / 100,
      dueDate: dueDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      notes,
      createdBy: req.user._id
    });

    // Audit log
    await AuditLog.create({
      action: 'create',
      entity: 'invoice',
      entityId: invoice._id,
      user: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      ipAddress: req.ip
    });

    res.status(201).json({
      success: true,
      message: 'Invoice created',
      data: invoice
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update invoice
 * @route   PUT /api/invoices/:id
 * @access  Private
 */
exports.updateInvoice = async (req, res, next) => {
  try {
    let invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      });
    }

    const oldData = invoice.toObject();
    Object.assign(invoice, req.body);
    await invoice.save();

    // Audit log
    await AuditLog.create({
      action: 'update',
      entity: 'invoice',
      entityId: invoice._id,
      user: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      ipAddress: req.ip,
      changes: { before: oldData, after: invoice.toObject() }
    });

    res.json({
      success: true,
      message: 'Invoice updated',
      data: invoice
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Send invoice via email
 * @route   POST /api/invoices/:id/send
 * @access  Private
 */
exports.sendInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      });
    }

    if (!invoice.customerEmail) {
      return res.status(400).json({
        success: false,
        message: 'Customer email not provided'
      });
    }

    await sendInvoiceEmail(invoice.customerEmail, {
      invoiceNumber: invoice.invoiceNumber,
      customerName: invoice.customerName,
      items: invoice.items,
      total: invoice.total,
      dueDate: invoice.dueDate
    });

    invoice.emailSent = true;
    invoice.sentDate = new Date();
    await invoice.save();

    // Audit log
    await AuditLog.create({
      action: 'email_sent',
      entity: 'invoice',
      entityId: invoice._id,
      user: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      ipAddress: req.ip,
      metadata: { sentTo: invoice.customerEmail }
    });

    res.json({
      success: true,
      message: 'Invoice sent to customer email'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark invoice as paid
 * @route   POST /api/invoices/:id/mark-paid
 * @access  Private
 */
exports.markInvoicePaid = async (req, res, next) => {
  try {
    const { paymentMethod = 'transfer' } = req.body;

    const invoice = await Invoice.findByIdAndUpdate(
      req.params.id,
      {
        status: 'paid',
        paymentDate: new Date(),
        paymentMethod
      },
      { new: true }
    );

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      });
    }

    // Audit log
    await AuditLog.create({
      action: 'update',
      entity: 'invoice',
      entityId: invoice._id,
      user: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      ipAddress: req.ip,
      changes: { status: 'paid' }
    });

    res.json({
      success: true,
      message: 'Invoice marked as paid',
      data: invoice
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete invoice
 * @route   DELETE /api/invoices/:id
 * @access  Private/Admin
 */
exports.deleteInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findByIdAndDelete(req.params.id);

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      });
    }

    // Audit log
    await AuditLog.create({
      action: 'delete',
      entity: 'invoice',
      entityId: invoice._id,
      user: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      ipAddress: req.ip
    });

    res.json({
      success: true,
      message: 'Invoice deleted'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get invoice statistics
 * @route   GET /api/invoices/stats/overview
 * @access  Private
 */
exports.getInvoiceStats = async (req, res, next) => {
  try {
    const stats = await Invoice.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalAmount: { $sum: '$total' }
        }
      }
    ]);

    const statusMap = {
      draft: { count: 0, totalAmount: 0 },
      sent: { count: 0, totalAmount: 0 },
      paid: { count: 0, totalAmount: 0 },
      overdue: { count: 0, totalAmount: 0 },
      cancelled: { count: 0, totalAmount: 0 }
    };

    stats.forEach((stat) => {
      statusMap[stat._id] = { count: stat.count, totalAmount: stat.totalAmount };
    });

    res.json({
      success: true,
      data: statusMap
    });
  } catch (error) {
    next(error);
  }
};
