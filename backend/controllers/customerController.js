const Customer = require('../models/Customer');
const Transaction = require('../models/Transaction');
const AuditLog = require('../models/AuditLog');

/**
 * @desc    Get all customers
 * @route   GET /api/customers
 * @access  Private
 */
exports.getCustomers = async (req, res, next) => {
  try {
    const { search, segment, sortBy = '-createdAt' } = req.query;
    let filter = {};

    if (search) {
      filter = {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
          { phone: { $regex: search, $options: 'i' } }
        ]
      };
    }

    if (segment) {
      filter.customerSegment = segment;
    }

    const customers = await Customer.find(filter).sort(sortBy).lean();

    res.json({
      success: true,
      count: customers.length,
      data: customers
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single customer
 * @route   GET /api/customers/:id
 * @access  Private
 */
exports.getCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    // Get customer transactions
    const transactions = await Transaction.find({ customerPhone: customer.phone })
      .sort('-createdAt')
      .lean();

    res.json({
      success: true,
      data: { ...customer.toObject(), transactions }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create customer
 * @route   POST /api/customers
 * @access  Private
 */
exports.createCustomer = async (req, res, next) => {
  try {
    const { name, email, phone, address, city, state, postalCode } = req.body;

    if (!name || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Name and phone are required'
      });
    }

    // Check if customer already exists
    const existingCustomer = await Customer.findOne({ phone });

    if (existingCustomer) {
      return res.status(400).json({
        success: false,
        message: 'Customer with this phone already exists'
      });
    }

    const customer = await Customer.create({
      name,
      email,
      phone,
      address,
      city,
      state,
      postalCode
    });

    // Audit log
    await AuditLog.create({
      action: 'create',
      entity: 'customer',
      entityId: customer._id,
      user: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      ipAddress: req.ip,
      status: 'success'
    });

    res.status(201).json({
      success: true,
      message: 'Customer created',
      data: customer
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update customer
 * @route   PUT /api/customers/:id
 * @access  Private
 */
exports.updateCustomer = async (req, res, next) => {
  try {
    let customer = await Customer.findById(req.params.id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    const oldData = customer.toObject();
    Object.assign(customer, req.body);
    await customer.save();

    // Audit log
    await AuditLog.create({
      action: 'update',
      entity: 'customer',
      entityId: customer._id,
      user: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      ipAddress: req.ip,
      changes: {
        before: oldData,
        after: customer.toObject()
      }
    });

    res.json({
      success: true,
      message: 'Customer updated',
      data: customer
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete customer
 * @route   DELETE /api/customers/:id
 * @access  Private/Admin
 */
exports.deleteCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findByIdAndDelete(req.params.id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    // Audit log
    await AuditLog.create({
      action: 'delete',
      entity: 'customer',
      entityId: customer._id,
      user: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      ipAddress: req.ip,
      status: 'success'
    });

    res.json({
      success: true,
      message: 'Customer deleted'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get customer statistics
 * @route   GET /api/customers/stats/overview
 * @access  Private
 */
exports.getCustomerStats = async (req, res, next) => {
  try {
    const totalCustomers = await Customer.countDocuments();
    const activeCustomers = await Customer.countDocuments({ isActive: true });
    const totalSpent = await Customer.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: '$totalSpent' }
        }
      }
    ]);

    const segmentBreakdown = await Customer.aggregate([
      {
        $group: {
          _id: '$customerSegment',
          count: { $sum: 1 }
        }
      }
    ]);

    const topCustomers = await Customer.find()
      .sort('-totalSpent')
      .limit(10)
      .lean();

    res.json({
      success: true,
      data: {
        totalCustomers,
        activeCustomers,
        totalSpent: totalSpent[0]?.total || 0,
        segmentBreakdown,
        topCustomers
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update customer loyalty points
 * @route   PUT /api/customers/:id/loyalty
 * @access  Private
 */
exports.updateLoyaltyPoints = async (req, res, next) => {
  try {
    const { points, operation = 'add' } = req.body;

    if (!points || typeof points !== 'number') {
      return res.status(400).json({
        success: false,
        message: 'Valid points value required'
      });
    }

    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    const oldPoints = customer.loyaltyPoints;

    if (operation === 'add') {
      customer.loyaltyPoints += points;
    } else if (operation === 'subtract') {
      customer.loyaltyPoints = Math.max(0, customer.loyaltyPoints - points);
    } else if (operation === 'set') {
      customer.loyaltyPoints = points;
    }

    await customer.save();

    // Audit log
    await AuditLog.create({
      action: 'update',
      entity: 'customer',
      entityId: customer._id,
      user: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      ipAddress: req.ip,
      changes: {
        loyaltyPoints: { before: oldPoints, after: customer.loyaltyPoints }
      }
    });

    res.json({
      success: true,
      message: 'Loyalty points updated',
      data: customer
    });
  } catch (error) {
    next(error);
  }
};
