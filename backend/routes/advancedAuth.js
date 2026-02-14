const express = require('express');
const router = express.Router();
const advancedAuthController = require('../controllers/advancedAuthController');
const { protect } = require('../middleware/auth');

// Password reset routes
router.post('/forgot-password', advancedAuthController.forgotPassword);
router.post('/reset-password', advancedAuthController.resetPassword);

// 2FA routes
router.post('/2fa/setup', protect, advancedAuthController.setup2FA);
router.post('/2fa/verify-setup', protect, advancedAuthController.verify2FASetup);
router.post('/2fa/send-code', advancedAuthController.send2FACode);
router.post('/2fa/verify-code', advancedAuthController.verify2FACode);
router.post('/2fa/disable', protect, advancedAuthController.disable2FA);

// Password update
router.put('/update-password', protect, advancedAuthController.updatePassword);

// Remember me
router.post('/remember-me', protect, advancedAuthController.rememberMe);

module.exports = router;
