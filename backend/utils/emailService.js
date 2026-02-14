const nodemailer = require('nodemailer');

// Initialize email transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: process.env.EMAIL_PORT || 587,
  secure: process.env.EMAIL_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

/**
 * Send password reset email
 */
const sendPasswordResetEmail = async (email, resetToken, userName) => {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Password Reset Request</h2>
      <p>Hi ${userName},</p>
      <p>You requested to reset your password. Click the button below to reset it.</p>
      <p>
        <a href="${resetUrl}" style="background-color: #3B82F6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block;">
          Reset Password
        </a>
      </p>
      <p>This link expires in 1 hour.</p>
      <p>If you didn't request this, please ignore this email.</p>
      <hr>
      <p style="font-size: 12px; color: #666;">
        © 2026 Computer Business Center Management System
      </p>
    </div>
  `;

  return transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to: email,
    subject: 'Password Reset Request',
    html: htmlContent
  });
};

/**
 * Send 2FA verification code
 */
const send2FAEmail = async (email, code, userName) => {
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Two-Factor Authentication</h2>
      <p>Hi ${userName},</p>
      <p>Your verification code is:</p>
      <div style="background-color: #f0f0f0; padding: 20px; border-radius: 4px; text-align: center;">
        <h1 style="letter-spacing: 5px; margin: 0;">${code}</h1>
      </div>
      <p>This code expires in 10 minutes.</p>
      <p>If you didn't request this, please contact support immediately.</p>
      <hr>
      <p style="font-size: 12px; color: #666;">
        © 2026 Computer Business Center Management System
      </p>
    </div>
  `;

  return transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to: email,
    subject: '2FA Verification Code',
    html: htmlContent
  });
};

/**
 * Send transaction receipt via email
 */
const sendTransactionReceipt = async (email, receiptData) => {
  const { transactionNumber, items, total, customerName, date } = receiptData;

  const itemsHtml = items
    .map(
      (item) => `
    <tr>
      <td style="padding: 8px; border-bottom: 1px solid #ddd;">${item.serviceName}</td>
      <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: center;">${item.quantity}</td>
      <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right;">₦${item.amount.toFixed(2)}</td>
    </tr>
  `
    )
    .join('');

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Transaction Receipt</h2>
      <p>Thank you for your transaction!</p>
      <p><strong>Transaction #:</strong> ${transactionNumber}</p>
      <p><strong>Customer:</strong> ${customerName}</p>
      <p><strong>Date:</strong> ${new Date(date).toLocaleDateString()}</p>
      
      <table style="width: 100%; margin: 20px 0;">
        <thead>
          <tr style="background-color: #f0f0f0;">
            <th style="padding: 8px; text-align: left;">Service</th>
            <th style="padding: 8px; text-align: center;">Qty</th>
            <th style="padding: 8px; text-align: right;">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
        <tfoot>
          <tr style="font-weight: bold; font-size: 16px;">
            <td colspan="2" style="padding: 8px; text-align: right;">Total:</td>
            <td style="padding: 8px; text-align: right;">₦${total.toFixed(2)}</td>
          </tr>
        </tfoot>
      </table>
      
      <p>Thank you for your patronage!</p>
      <hr>
      <p style="font-size: 12px; color: #666;">
        © 2026 Computer Business Center Management System
      </p>
    </div>
  `;

  return transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to: email,
    subject: `Receipt - Transaction #${transactionNumber}`,
    html: htmlContent
  });
};

/**
 * Send invoice via email
 */
const sendInvoiceEmail = async (email, invoiceData) => {
  const { invoiceNumber, customerName, items, total, dueDate } = invoiceData;

  const itemsHtml = items
    .map(
      (item) => `
    <tr>
      <td style="padding: 8px; border-bottom: 1px solid #ddd;">${item.serviceName}</td>
      <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: center;">${item.quantity}</td>
      <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right;">₦${item.amount.toFixed(2)}</td>
    </tr>
  `
    )
    .join('');

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Invoice</h2>
      <p>Dear ${customerName},</p>
      <p>Please find your invoice below.</p>
      <p><strong>Invoice #:</strong> ${invoiceNumber}</p>
      <p><strong>Due Date:</strong> ${new Date(dueDate).toLocaleDateString()}</p>
      
      <table style="width: 100%; margin: 20px 0;">
        <thead>
          <tr style="background-color: #f0f0f0;">
            <th style="padding: 8px; text-align: left;">Service</th>
            <th style="padding: 8px; text-align: center;">Qty</th>
            <th style="padding: 8px; text-align: right;">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
        <tfoot>
          <tr style="font-weight: bold; font-size: 16px;">
            <td colspan="2" style="padding: 8px; text-align: right;">Total Due:</td>
            <td style="padding: 8px; text-align: right;">₦${total.toFixed(2)}</td>
          </tr>
        </tfoot>
      </table>
      
      <p>Please remit payment by the due date. Thank you!</p>
      <hr>
      <p style="font-size: 12px; color: #666;">
        © 2026 Computer Business Center Management System
      </p>
    </div>
  `;

  return transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to: email,
    subject: `Invoice ${invoiceNumber}`,
    html: htmlContent
  });
};

/**
 * Send email verification email
 */
const sendEmailVerification = async (email, verificationToken, userName) => {
  const verifyUrl = `${process.env.CLIENT_URL}/verify-email?token=${verificationToken}`;

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Verify Your Email</h2>
      <p>Hi ${userName},</p>
      <p>Please verify your email by clicking the button below.</p>
      <p>
        <a href="${verifyUrl}" style="background-color: #3B82F6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block;">
          Verify Email
        </a>
      </p>
      <p>This link expires in 24 hours.</p>
      <hr>
      <p style="font-size: 12px; color: #666;">
        © 2026 Computer Business Center Management System
      </p>
    </div>
  `;

  return transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to: email,
    subject: 'Verify Your Email',
    html: htmlContent
  });
};

/**
 * Send admin notification
 */
const sendAdminNotification = async (adminEmail, subject, notificationData) => {
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>${subject}</h2>
      <p>${notificationData.message}</p>
      ${notificationData.details ? `<pre>${JSON.stringify(notificationData.details, null, 2)}</pre>` : ''}
      <hr>
      <p style="font-size: 12px; color: #666;">
        © 2026 Computer Business Center Management System
      </p>
    </div>
  `;

  return transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to: adminEmail,
    subject,
    html: htmlContent
  });
};

module.exports = {
  sendPasswordResetEmail,
  send2FAEmail,
  sendTransactionReceipt,
  sendInvoiceEmail,
  sendEmailVerification,
  sendAdminNotification,
  transporter
};
