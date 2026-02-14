const Settings = require('../models/Settings');

/**
 * @desc    Get settings
 * @route   GET /api/settings
 * @access  Private
 */
exports.getSettings = async (req, res, next) => {
  try {
    const settings = await Settings.getSettings();

    res.status(200).json({
      success: true,
      settings
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update settings
 * @route   PUT /api/settings
 * @access  Private/Admin
 */
exports.updateSettings = async (req, res, next) => {
  try {
    let settings = await Settings.getSettings();

    // Update fields
    const allowedFields = [
      'businessName',
      'businessEmail',
      'businessPhone',
      'businessAddress',
      'currency',
      'currencyCode',
      'taxRate',
      'logo',
      'receiptFooter',
      'socialMedia',
      'theme',
      'features'
    ];

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        settings[field] = req.body[field];
      }
    });

    settings.updatedBy = req.user._id;
    await settings.save();

    res.status(200).json({
      success: true,
      message: 'Settings updated successfully',
      settings
    });
  } catch (error) {
    next(error);
  }
};
