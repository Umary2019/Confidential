const Transaction = require('../models/Transaction');
const Service = require('../models/Service');

/**
 * @desc    Get all transactions
 * @route   GET /api/transactions
 * @access  Private
 */
exports.getTransactions = async (req, res, next) => {
  try {
    const { 
      startDate, 
      endDate, 
      status, 
      paymentMethod, 
      createdBy,
      page = 1,
      limit = 50 
    } = req.query;

    // Build query
    let query = {};

    // Date range filter
    if (startDate || endDate) {
      query.date = {};
      if (startDate) {
        query.date.$gte = new Date(startDate);
      }
      if (endDate) {
        query.date.$lte = new Date(endDate);
      }
    }

    // Status filter
    if (status) {
      query.status = status;
    }

    // Payment method filter
    if (paymentMethod) {
      query.paymentMethod = paymentMethod;
    }

    // Created by filter (staff filter)
    if (createdBy) {
      query.createdBy = createdBy;
    }

    // Pagination
    const skip = (page - 1) * limit;

    const transactions = await Transaction.find(query)
      .populate('createdBy', 'name email')
      .populate('items.service', 'name category')
      .sort({ date: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Transaction.countDocuments(query);

    res.status(200).json({
      success: true,
      count: transactions.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      transactions
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single transaction
 * @route   GET /api/transactions/:id
 * @access  Private
 */
exports.getTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('items.service', 'name category');

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    res.status(200).json({
      success: true,
      transaction
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create new transaction
 * @route   POST /api/transactions
 * @access  Private
 */
exports.createTransaction = async (req, res, next) => {
  try {
    const { items, discount, discountType, paymentMethod, customerName, customerPhone, notes } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please add at least one service'
      });
    }

    // Process items and calculate totals
    const processedItems = [];
    let subtotal = 0;

    for (const item of items) {
      let itemData;

      // Check if this is a custom service or has serviceName/pricePerUnit already set
      if (item.serviceName && item.pricePerUnit !== undefined) {
        // Custom service or service with overridden price
        const amount = item.pricePerUnit * item.quantity;
        subtotal += amount;

        itemData = {
          service: item.service && item.service.match(/^[0-9a-fA-F]{24}$/) ? item.service : null, // Only set if valid ObjectId
          serviceName: item.serviceName,
          quantity: item.quantity,
          pricePerUnit: item.pricePerUnit,
          amount
        };
      } else {
        // Regular service - look up from database
        const service = await Service.findById(item.service);

        if (!service) {
          return res.status(404).json({
            success: false,
            message: `Service not found: ${item.service}`
          });
        }

        if (!service.isActive) {
          return res.status(400).json({
            success: false,
            message: `Service is not active: ${service.name}`
          });
        }

        const amount = service.price * item.quantity;
        subtotal += amount;

        itemData = {
          service: service._id,
          serviceName: service.name,
          quantity: item.quantity,
          pricePerUnit: service.price,
          amount
        };
      }

      processedItems.push(itemData);
    }

    // Calculate discount
    let discountAmount = 0;
    if (discount && discount > 0) {
      if (discountType === 'percentage') {
        discountAmount = (subtotal * discount) / 100;
      } else {
        discountAmount = discount;
      }
    }

    const total = subtotal - discountAmount;

    // Create transaction
    const transaction = await Transaction.create({
      items: processedItems,
      subtotal,
      discount: discountAmount,
      discountType: discountType || 'fixed',
      total,
      paymentMethod: paymentMethod || 'cash',
      customerName,
      customerPhone,
      notes,
      createdBy: req.user._id
    });

    const populatedTransaction = await Transaction.findById(transaction._id)
      .populate('createdBy', 'name email')
      .populate('items.service', 'name category');

    res.status(201).json({
      success: true,
      message: 'Transaction created successfully',
      transaction: populatedTransaction
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update transaction
 * @route   PUT /api/transactions/:id
 * @access  Private/Admin
 */
exports.updateTransaction = async (req, res, next) => {
  try {
    let transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    // Only allow updating certain fields
    const allowedUpdates = ['status', 'notes', 'customerName', 'customerPhone'];
    const updates = {};

    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    transaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email')
     .populate('items.service', 'name category');

    res.status(200).json({
      success: true,
      message: 'Transaction updated successfully',
      transaction
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete transaction
 * @route   DELETE /api/transactions/:id
 * @access  Private/Admin
 */
exports.deleteTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    await transaction.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Transaction deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get today's transactions
 * @route   GET /api/transactions/today
 * @access  Private
 */
exports.getTodayTransactions = async (req, res, next) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const transactions = await Transaction.find({
      date: { $gte: startOfDay, $lte: endOfDay },
      status: 'completed'
    })
      .populate('createdBy', 'name')
      .sort({ date: -1 });

    const totalRevenue = transactions.reduce((sum, txn) => sum + txn.total, 0);
    const totalServices = transactions.reduce((sum, txn) => sum + txn.items.length, 0);

    res.status(200).json({
      success: true,
      count: transactions.length,
      totalRevenue,
      totalServices,
      transactions
    });
  } catch (error) {
    next(error);
  }
};
