const Inventory = require('../models/Inventory');
const AuditLog = require('../models/AuditLog');

/**
 * @desc    Get all inventory items
 * @route   GET /api/inventory
 * @access  Private
 */
exports.getInventory = async (req, res, next) => {
  try {
    const { category, status, search, sortBy = '-createdAt' } = req.query;
    let filter = { isActive: true };

    if (category) filter.category = category;
    if (status) filter.status = status;

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const items = await Inventory.find(filter).sort(sortBy).lean();

    // Get summary stats
    const stats = await Inventory.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalItems: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' },
          totalValue: { $sum: '$totalCost' },
          lowStockCount: {
            $sum: { $cond: [{ $eq: ['$status', 'low_stock'] }, 1, 0] }
          }
        }
      }
    ]);

    res.json({
      success: true,
      count: items.length,
      stats: stats[0] || { totalItems: 0, totalQuantity: 0, totalValue: 0, lowStockCount: 0 },
      data: items
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single inventory item
 * @route   GET /api/inventory/:id
 * @access  Private
 */
exports.getInventoryItem = async (req, res, next) => {
  try {
    const item = await Inventory.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Inventory item not found'
      });
    }

    res.json({
      success: true,
      data: item
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create inventory item
 * @route   POST /api/inventory
 * @access  Private
 */
exports.createInventoryItem = async (req, res, next) => {
  try {
    const { name, description, category, quantity, minStockLevel, costPerUnit, supplier, location } = req.body;

    if (!name || !category || quantity === undefined || !minStockLevel || !costPerUnit) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    const item = await Inventory.create({
      name,
      description,
      category,
      quantity,
      minStockLevel,
      costPerUnit,
      supplier,
      location,
      createdBy: req.user._id
    });

    // Audit log
    await AuditLog.create({
      action: 'create',
      entity: 'inventory',
      entityId: item._id,
      user: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      ipAddress: req.ip
    });

    res.status(201).json({
      success: true,
      message: 'Inventory item created',
      data: item
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update inventory item
 * @route   PUT /api/inventory/:id
 * @access  Private
 */
exports.updateInventoryItem = async (req, res, next) => {
  try {
    let item = await Inventory.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Inventory item not found'
      });
    }

    const oldData = item.toObject();
    Object.assign(item, req.body);
    await item.save();

    // Audit log
    await AuditLog.create({
      action: 'update',
      entity: 'inventory',
      entityId: item._id,
      user: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      ipAddress: req.ip,
      changes: { before: oldData, after: item.toObject() }
    });

    res.json({
      success: true,
      message: 'Inventory item updated',
      data: item
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete inventory item
 * @route   DELETE /api/inventory/:id
 * @access  Private/Admin
 */
exports.deleteInventoryItem = async (req, res, next) => {
  try {
    const item = await Inventory.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Inventory item not found'
      });
    }

    // Audit log
    await AuditLog.create({
      action: 'delete',
      entity: 'inventory',
      entityId: item._id,
      user: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      ipAddress: req.ip
    });

    res.json({
      success: true,
      message: 'Inventory item deleted'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Adjust stock level
 * @route   PUT /api/inventory/:id/adjust-stock
 * @access  Private
 */
exports.adjustStock = async (req, res, next) => {
  try {
    const { quantity, reason = 'adjustment' } = req.body;

    if (!quantity || typeof quantity !== 'number') {
      return res.status(400).json({
        success: false,
        message: 'Valid quantity required'
      });
    }

    const item = await Inventory.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Inventory item not found'
      });
    }

    const oldQuantity = item.quantity;
    item.quantity += quantity;

    if (item.quantity < 0) {
      item.quantity = 0;
    }

    item.lastRestockDate = new Date();
    await item.save();

    // Audit log
    await AuditLog.create({
      action: 'update',
      entity: 'inventory',
      entityId: item._id,
      user: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      ipAddress: req.ip,
      changes: {
        quantity: { before: oldQuantity, after: item.quantity, reason }
      }
    });

    res.json({
      success: true,
      message: 'Stock adjusted',
      data: item
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get low stock items
 * @route   GET /api/inventory/low-stock
 * @access  Private
 */
exports.getLowStockItems = async (req, res, next) => {
  try {
    const items = await Inventory.find({
      isActive: true,
      $expr: { $lte: ['$quantity', '$minStockLevel'] }
    }).sort('-createdAt');

    res.json({
      success: true,
      count: items.length,
      data: items
    });
  } catch (error) {
    next(error);
  }
};
