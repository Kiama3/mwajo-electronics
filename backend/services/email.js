import * as nodemailer from 'nodemailer';

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD
  }
});

// Verify connection on startup
transporter.verify((error, success) => {
  if (error) {
    console.error('⚠️ Email service error:', error);
  } else {
    console.log('✅ Email service ready to send messages');
  }
});

// ─── ORDER CONFIRMATION EMAIL ──────────────────────────────────────────────
export async function sendOrderConfirmationEmail(order, user) {
  const itemsHtml = order.items.map(item => `
    <tr>
      <td style="padding: 8px 12px; border-bottom: 1px solid #eee;">${item.name}</td>
      <td style="padding: 8px 12px; border-bottom: 1px solid #eee; text-align: center;">${item.qty}</td>
      <td style="padding: 8px 12px; border-bottom: 1px solid #eee; text-align: right;">KES ${item.price.toLocaleString()}</td>
      <td style="padding: 8px 12px; border-bottom: 1px solid #eee; text-align: right;">KES ${(item.price * item.qty).toLocaleString()}</td>
    </tr>
  `).join('');

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #0A1628; color: #fff; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #fff; padding: 24px; border: 1px solid #e0e0e0; border-radius: 0 0 8px 8px; }
        .order-details { background: #f8f9fa; padding: 16px; border-radius: 6px; margin: 16px 0; }
        table { width: 100%; border-collapse: collapse; margin: 16px 0; }
        th { background: #f1f3f7; padding: 10px 12px; text-align: left; font-size: 13px; }
        td { padding: 8px 12px; border-bottom: 1px solid #eee; }
        .total { font-size: 18px; font-weight: 700; text-align: right; padding-top: 12px; border-top: 2px solid #FF6B2B; }
        .footer { text-align: center; padding: 16px; color: #888; font-size: 12px; }
        .button { display: inline-block; background: #FF6B2B; color: #fff; padding: 10px 24px; border-radius: 6px; text-decoration: none; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1 style="margin: 0;">MWAJO ELECTRONICS</h1>
          <p style="margin: 4px 0 0; opacity: 0.8;">Order Confirmation</p>
        </div>
        <div class="content">
          <h2>Thank you for your order, ${user.name}!</h2>
          <p>Your order has been confirmed and is being processed.</p>

          <div class="order-details">
            <p><strong>Order ID:</strong> ${order.id}</p>
            <p><strong>Placed:</strong> ${new Date(order.placedAt).toLocaleString('en-KE')}</p>
            <p><strong>Payment Method:</strong> ${order.paymentMethod?.toUpperCase() || 'M-Pesa'}</p>
            <p><strong>Delivery Address:</strong> ${order.address?.address}, ${order.address?.city}</p>
          </div>

          <h3>Order Items</h3>
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th style="text-align: center;">Qty</th>
                <th style="text-align: right;">Price</th>
                <th style="text-align: right;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
            <tfoot>
              <tr>
                <td colspan="3" style="text-align: right; font-weight: 600;">Subtotal</td>
                <td style="text-align: right;">KES ${order.total.toLocaleString()}</td>
              </tr>
              <tr>
                <td colspan="3" style="text-align: right; font-weight: 600;">Delivery</td>
                <td style="text-align: right;">${order.total >= 5000 ? 'FREE' : 'KES 350'}</td>
              </tr>
              <tr>
                <td colspan="3" style="text-align: right; font-weight: 700; font-size: 18px;">Total</td>
                <td style="text-align: right; font-weight: 700; font-size: 18px; color: #FF6B2B;">KES ${order.total.toLocaleString()}</td>
              </tr>
            </tfoot>
          </table>

          <div style="text-align: center; margin: 24px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/orders" class="button">Track Your Order</a>
          </div>

          <p style="font-size: 14px; color: #666;">We'll notify you when your order is dispatched. For any questions, call us at <strong>0800 724 724</strong>.</p>
        </div>
        <div class="footer">
          <p>© 2025 Mwajo Electronics Ltd. All rights reserved.</p>
          <p>Mwajo House, Mombasa Road, Nairobi</p>
        </div>
      </div>
    </html>
  `;

  const mailOptions = {
    from: `"Mwajo Electronics" <${process.env.SMTP_USER}>`,
    to: user.email,
    subject: `Order Confirmation - ${order.id}`,
    html: html
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`📧 Order confirmation email sent to ${user.email}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email error:', error);
    return { success: false, error: error.message };
  }
}

// ─── ORDER STATUS UPDATE EMAIL ─────────────────────────────────────────────
export async function sendOrderStatusEmail(order, user, newStatus) {
  const statusMessages = {
    processing: 'Your order is being processed and prepared for dispatch.',
    dispatched: 'Your order has been dispatched and is on its way to you!',
    delivered: 'Your order has been delivered. We hope you love your new appliances!',
    cancelled: 'Your order has been cancelled as per your request.'
  };

  const statusColors = {
    processing: '#4CC9F0',
    dispatched: '#FF6B2B',
    delivered: '#18A558',
    cancelled: '#E53E3E'
  };

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #0A1628; color: #fff; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #fff; padding: 24px; border: 1px solid #e0e0e0; border-radius: 0 0 8px 8px; }
        .status { background: #f0f7ff; padding: 16px; border-radius: 6px; margin: 16px 0; text-align: center; }
        .status h2 { margin: 0; color: ${statusColors[newStatus] || '#FF6B2B'}; }
        .footer { text-align: center; padding: 16px; color: #888; font-size: 12px; }
        .button { display: inline-block; background: #FF6B2B; color: #fff; padding: 10px 24px; border-radius: 6px; text-decoration: none; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1 style="margin: 0;">MWAJO ELECTRONICS</h1>
        </div>
        <div class="content">
          <h2>Order Status Update</h2>
          <p>Hi ${user.name},</p>
          <div class="status">
            <h2>${newStatus.toUpperCase()}</h2>
            <p style="margin: 8px 0 0;">${statusMessages[newStatus] || ''}</p>
          </div>
          <p><strong>Order ID:</strong> ${order.id}</p>
          <div style="text-align: center; margin: 24px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/orders" class="button">View Order Details</a>
          </div>
        </div>
        <div class="footer">
          <p>© 2025 Mwajo Electronics Ltd. All rights reserved.</p>
        </div>
      </div>
    </html>
  `;

  const mailOptions = {
    from: `"Mwajo Electronics" <${process.env.SMTP_USER}>`,
    to: user.email,
    subject: `Order ${newStatus} - ${order.id}`,
    html: html
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`📧 Order status email sent to ${user.email}`);
    return { success: true };
  } catch (error) {
    console.error('❌ Email error:', error);
    return { success: false, error: error.message };
  }
}

// ─── PASSWORD RESET EMAIL ──────────────────────────────────────────────────
export async function sendPasswordResetEmail(email, token) {
  const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${token}`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; color: #333; line-height: 1.6; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #0A1628; color: #fff; padding: 30px 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .header h1 { margin: 0; font-size: 24px; }
        .header p { margin: 4px 0 0; opacity: 0.8; font-size: 14px; }
        .content { background: #fff; padding: 30px; border: 1px solid #e0e0e0; border-radius: 0 0 8px 8px; }
        .content h2 { color: #0A1628; margin-top: 0; }
        .button { display: inline-block; background: #FF6B2B; color: #fff; padding: 14px 32px; border-radius: 6px; text-decoration: none; font-weight: 600; }
        .divider { border-top: 1px solid #e0e0e0; margin: 24px 0; }
        .footer { text-align: center; padding: 16px; color: #888; font-size: 12px; }
        .warning { background: #FFF8E8; padding: 12px 16px; border-radius: 6px; border-left: 4px solid #F4A621; margin: 16px 0; }
        .code-box { background: #f5f5f5; padding: 12px; border-radius: 6px; font-family: monospace; word-break: break-all; font-size: 13px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>MWAJO ELECTRONICS</h1>
          <p>Password Reset Request</p>
        </div>
        <div class="content">
          <h2>Reset Your Password</h2>
          <p>Hello,</p>
          <p>We received a request to reset the password for your Mwajo Electronics account. Click the button below to create a new password:</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetLink}" class="button">Reset Password</a>
          </div>
          
          <div class="warning">
            <strong>⚠️ This link will expire in 1 hour.</strong>
          </div>
          
          <p style="font-size: 14px; color: #666;">If you didn't request this, please ignore this email. Your password will remain unchanged.</p>
          
          <div class="divider"></div>
          
          <p style="font-size: 13px; color: #888;">Or copy and paste this link into your browser:</p>
          <div class="code-box">${resetLink}</div>
          
          <p style="font-size: 13px; color: #888; margin-top: 16px;">For security, this link can only be used once.</p>
        </div>
        <div class="footer">
          <p>© 2025 Mwajo Electronics Ltd. All rights reserved.</p>
          <p>Mwajo House, Mombasa Road, Nairobi</p>
        </div>
      </div>
    </html>
  `;

  const mailOptions = {
    from: `"Mwajo Electronics" <${process.env.SMTP_USER}>`,
    to: email,
    subject: 'Password Reset Request - Mwajo Electronics',
    html: html
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`📧 Password reset email sent to ${email}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Password reset email error:', error);
    return { success: false, error: error.message };
  }
}