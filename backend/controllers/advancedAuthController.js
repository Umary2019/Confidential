const User = require('../models/User');
const PasswordReset = require('../models/PasswordReset');
const TwoFactorAuth = require('../models/TwoFactorAuth');
const AuditLog = require('../models/AuditLog');
const crypto = require('crypto');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const { sendPasswordResetEmail, send2FAEmail, sendEmailVerification } = require('../utils/emailService');

/**
 * @desc    Request password reset
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an email'
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');

    // Save reset token
    await PasswordReset.create({
      user: user._id,
      token: resetToken,
      tokenHash
    });

    // Send email
    await sendPasswordResetEmail(email, resetToken, user.name);

    // Audit log
    await AuditLog.create({
      action: 'password_change',
      entity: 'auth',
      user: user._id,
      userName: user.name,
      userEmail: user.email,
      ipAddress: req.ip,
      status: 'success'
    });

    res.json({
      success: true,
      message: 'Password reset email sent'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reset password with token
 * @route   POST /api/auth/reset-password
 * @access  Public
 */
exports.resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword, confirmPassword } = req.body;

    if (!token || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters'
      });
    }

    // Find and verify token
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const resetRecord = await PasswordReset.findOne({
      tokenHash,
      isUsed: false,
      expiresAt: { $gt: new Date() }
    });

    if (!resetRecord) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token'
      });
    }

    // Update password
    const user = await User.findById(resetRecord.user);
    user.password = newPassword;
    user.passwordChangedAt = new Date();
    await user.save();

    // Mark token as used
    resetRecord.isUsed = true;
    resetRecord.usedAt = new Date();
    await resetRecord.save();

    // Audit log
    await AuditLog.create({
      action: 'password_change',
      entity: 'auth',
      user: user._id,
      userName: user.name,
      userEmail: user.email,
      ipAddress: req.ip,
      status: 'success'
    });

    res.json({
      success: true,
      message: 'Password reset successful'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Generate 2FA secret
 * @route   POST /api/auth/2fa/setup
 * @access  Private
 */
exports.setup2FA = async (req, res, next) => {
  try {
    const { method } = req.body;

    if (!method || !['email', 'authenticator', 'sms'].includes(method)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid 2FA method'
      });
    }

    // Unpack user info (needs to be set by auth middleware)
    const user = await User.findById(req.user._id);

    let twoFactorAuth = await TwoFactorAuth.findOne({ user: user._id });

    if (!twoFactorAuth) {
      twoFactorAuth = await TwoFactorAuth.create({
        user: user._id,
        method
      });
    }

    let response = {
      success: true,
      message: '2FA setup initiated',
      method
    };

    if (method === 'authenticator') {
      // Generate secret for authenticator app
      const secret = speakeasy.generateSecret({
        name: `Business Center (${user.email})`,
        issuer: 'Business Center Management',
        length: 32
      });

      // Generate QR code
      const qrCode = await QRCode.toDataURL(secret.otpauth_url);

      twoFactorAuth.secret = secret.base32;
      await twoFactorAuth.save();

      response.secret = secret.base32;
      response.qrCode = qrCode;
    } else if (method === 'email') {
      response.message = '2FA alerts will be sent to your email';
    }

    res.json(response);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Verify 2FA setup
 * @route   POST /api/auth/2fa/verify-setup
 * @access  Private
 */
exports.verify2FASetup = async (req, res, next) => {
  try {
    const { code, method } = req.body;
    const user = await User.findById(req.user._id);

    let twoFactorAuth = await TwoFactorAuth.findOne({ user: user._id });

    if (!twoFactorAuth) {
      return res.status(400).json({
        success: false,
        message: 'Initialize 2FA setup first'
      });
    }

    if (method === 'authenticator') {
      // Verify TOTP code
      const verified = speakeasy.totp.verify({
        secret: twoFactorAuth.secret,
        encoding: 'base32',
        token: code,
        window: 2
      });

      if (!verified) {
        return res.status(400).json({
          success: false,
          message: 'Invalid verification code'
        });
      }

      // Generate backup codes
      const backupCodes = Array.from({ length: 10 }, () =>
        crypto.randomBytes(4).toString('hex').toUpperCase()
      );

      twoFactorAuth.backupCodes = backupCodes;
      twoFactorAuth.isEnabled = true;
      twoFactorAuth.enabledDate = new Date();
      await twoFactorAuth.save();

      user.twoFactorEnabled = true;
      user.twoFactorMethod = method;
      await user.save();

      res.json({
        success: true,
        message: '2FA enabled successfully',
        backupCodes
      });
    } else if (method === 'email') {
      twoFactorAuth.isEnabled = true;
      twoFactorAuth.enabledDate = new Date();
      await twoFactorAuth.save();

      user.twoFactorEnabled = true;
      user.twoFactorMethod = method;
      await user.save();

      res.json({
        success: true,
        message: '2FA enabled successfully'
      });
    }

    // Audit log
    await AuditLog.create({
      action: 'update',
      entity: 'auth',
      user: user._id,
      userName: user.name,
      userEmail: user.email,
      ipAddress: req.ip,
      changes: { twoFactorEnabled: true, method }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Send 2FA code via email
 * @route   POST /api/auth/2fa/send-code
 * @access  Public
 */
exports.send2FACode = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email'
      });
    }

    const user = await User.findOne({ email });

    if (!user || !user.twoFactorEnabled) {
      return res.status(400).json({
        success: false,
        message: 'User not found or 2FA not enabled'
      });
    }

    // Generate verification code
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // Store code temporarily (expires in 10 minutes)
    await TwoFactorAuth.updateOne(
      { user: user._id },
      {
        $set: {
          'currentCode': code,
          'codeExpires': new Date(Date.now() + 10 * 60 * 1000)
        }
      }
    );

    // Send email
    await send2FAEmail(email, code, user.name);

    res.json({
      success: true,
      message: '2FA code sent to email'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Verify 2FA code and login
 * @route   POST /api/auth/2fa/verify-code
 * @access  Public
 */
exports.verify2FACode = async (req, res, next) => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and code'
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    const twoFactorAuth = await TwoFactorAuth.findOne({ user: user._id });

    if (!twoFactorAuth || !twoFactorAuth.isEnabled) {
      return res.status(400).json({
        success: false,
        message: '2FA not enabled'
      });
    }

    // For authenticator app
    if (twoFactorAuth.method === 'authenticator') {
      const verified = speakeasy.totp.verify({
        secret: twoFactorAuth.secret,
        encoding: 'base32',
        token: code,
        window: 2
      });

      if (!verified) {
        return res.status(400).json({
          success: false,
          message: 'Invalid 2FA code'
        });
      }
    }
    // For email method
    else if (twoFactorAuth.method === 'email') {
      if (code !== twoFactorAuth.currentCode || new Date() > twoFactorAuth.codeExpires) {
        return res.status(400).json({
          success: false,
          message: 'Invalid or expired code'
        });
      }
    }

    // Clear 2FA code
    await TwoFactorAuth.updateOne(
      { user: user._id },
      { $unset: { currentCode: 1, codeExpires: 1 } }
    );

    // Update last login and verified status
    twoFactorAuth.lastVerified = new Date();
    await twoFactorAuth.save();

    user.lastLogin = new Date();
    await user.save();

    // Create session token
    const sessionToken = crypto.randomBytes(32).toString('hex');
    user.sessionTokens.push({
      token: sessionToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    });
    await user.save();

    res.json({
      success: true,
      message: '2FA verification successful',
      sessionToken,
      user: user.toJSON()
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Disable 2FA
 * @route   POST /api/auth/2fa/disable
 * @access  Private
 */
exports.disable2FA = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    await TwoFactorAuth.updateOne(
      { user: user._id },
      {
        isEnabled: false,
        lastVerified: null,
        secret: null,
        backupCodes: []
      }
    );

    user.twoFactorEnabled = false;
    await user.save();

    // Audit log
    await AuditLog.create({
      action: 'update',
      entity: 'auth',
      user: user._id,
      userName: user.name,
      userEmail: user.email,
      ipAddress: req.ip,
      changes: { twoFactorEnabled: false }
    });

    res.json({
      success: true,
      message: '2FA disabled successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update password
 * @route   PUT /api/auth/update-password
 * @access  Private
 */
exports.updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all password fields'
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'New passwords do not match'
      });
    }

    const isMatch = await user.matchPassword(currentPassword);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    user.password = newPassword;
    user.passwordChangedAt = new Date();
    await user.save();

    // Audit log
    await AuditLog.create({
      action: 'password_change',
      entity: 'auth',
      user: user._id,
      userName: user.name,
      userEmail: user.email,
      ipAddress: req.ip,
      status: 'success'
    });

    res.json({
      success: true,
      message: 'Password updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Remember me token
 * @route   POST /api/auth/remember-me
 * @access  Private
 */
exports.rememberMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const rememberToken = crypto.randomBytes(32).toString('hex');

    user.rememberMeToken = rememberToken;
    await user.save();

    // Set cookie that lasts 30 days
    res.cookie('rememberMe', rememberToken, {
      maxAge: 30 * 24 * 60 * 60 * 1000,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production'
    });

    res.json({
      success: true,
      message: 'Remember me enabled'
    });
  } catch (error) {
    next(error);
  }
};
