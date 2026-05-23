const { User } = require('../models');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
require('dotenv').config();

// Token generators
const generateAccessToken = (userId) => {
  return jwt.sign(
    { id: userId }, 
    process.env.JWT_SECRET || 'XM_BAKERIES_SUPER_SECRET_KEY_KIGALI_2026', 
    { expiresIn: process.env.JWT_EXPIRE || '2h' }
  );
};

const generateRefreshToken = (userId) => {
  return jwt.sign(
    { id: userId }, 
    process.env.JWT_REFRESH_SECRET || 'XM_BAKERIES_REFRESH_SECRET_KEY_KIGALI_2026', 
    { expiresIn: process.env.JWT_REFRESH_EXPIRE || '7d' }
  );
};

// Mailer fallback
const sendEmailMock = async (email, subject, text) => {
  console.log(`\n======================================================`);
  console.log(`[Email Service] MOCK EMAIL SENT`);
  console.log(`TO:      ${email}`);
  console.log(`SUBJECT: ${subject}`);
  console.log(`BODY:\n${text}`);
  console.log(`======================================================\n`);
  
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: parseInt(process.env.EMAIL_PORT || '2525', 10),
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });
      await transporter.sendMail({
        from: process.env.EMAIL_FROM || 'no-reply@xmbakeries.rw',
        to: email,
        subject,
        text
      });
      console.log('[Email Service] Actual SMTP delivery succeeded.');
    } catch (err) {
      console.error('[Email Service] Actual SMTP delivery failed, mock console delivery preserved:', err.message);
    }
  }
};

// Register User
exports.register = async (req, res, next) => {
  try {
    const { username, email, password, role, phone, address } = req.body;

    const userExists = await User.findOne({ where: { email } });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User with this email already exists' });
    }

    const usernameExists = await User.findOne({ where: { username } });
    if (usernameExists) {
      return res.status(400).json({ success: false, message: 'Username is already taken' });
    }

    const user = await User.create({
      username,
      email,
      password,
      role: role || 'Customer',
      phone,
      address
    });

    const accessToken = generateAccessToken(user.id);
    const refreshToken = generateRefreshToken(user.id);

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        phone: user.phone,
        address: user.address
      }
    });
  } catch (error) {
    next(error);
  }
};

// Login User
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const accessToken = generateAccessToken(user.id);
    const refreshToken = generateRefreshToken(user.id);

    // Logging user activity in console
    console.log(`[User Activity] User logged in: ${user.username} (Role: ${user.role})`);

    return res.json({
      success: true,
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        phone: user.phone,
        address: user.address
      }
    });
  } catch (error) {
    next(error);
  }
};

// Refresh Token
exports.refreshToken = async (req, res, next) => {
  try {
    const { token } = req.body;
    if (!token) {
      return res.status(400).json({ success: false, message: 'Refresh token is required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET || 'XM_BAKERIES_REFRESH_SECRET_KEY_KIGALI_2026');
    const user = await User.findByPk(decoded.id);

    if (!user) {
      return res.status(401).json({ success: false, message: 'User session expired or not found' });
    }

    const newAccessToken = generateAccessToken(user.id);
    return res.json({
      success: true,
      accessToken: newAccessToken
    });
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid refresh token' });
  }
};

// Request OTP
exports.requestOtp = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes from now

    user.otp = otp;
    user.otpExpiry = expiry;
    await user.save();

    const emailBody = `Hello ${user.username},\n\nYour XM Bakeries OTP code is: ${otp}\n\nThis OTP will expire in 10 minutes.`;
    await sendEmailMock(user.email, 'XM Bakeries OTP Verification', emailBody);

    return res.json({
      success: true,
      message: 'OTP sent to registered email'
    });
  } catch (error) {
    next(error);
  }
};

// Verify OTP
exports.verifyOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (!user.otp || !user.otpExpiry || user.otpExpiry < new Date()) {
      return res.status(400).json({ success: false, message: 'OTP expired or not requested' });
    }

    if (user.otp !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid OTP code' });
    }

    // Reset OTP fields upon successful verification
    user.otp = null;
    user.otpExpiry = null;
    await user.save();

    return res.json({
      success: true,
      message: 'OTP verification successful'
    });
  } catch (error) {
    next(error);
  }
};

// Password Reset Request
exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(404).json({ success: false, message: 'Email address not found' });
    }

    // Generate quick temp reset token (simple 6 digit code for convenience)
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    user.otp = resetCode;
    user.otpExpiry = new Date(Date.now() + 15 * 60 * 1000); // 15 mins
    await user.save();

    const emailBody = `Hello ${user.username},\n\nYou requested a password reset. Use verification code: ${resetCode} to complete the reset process.\n\nThis code will expire in 15 minutes.`;
    await sendEmailMock(user.email, 'XM Bakeries Password Reset Request', emailBody);

    return res.json({
      success: true,
      message: 'Password reset code has been sent to your email.'
    });
  } catch (error) {
    next(error);
  }
};

// Reset Password with Code
exports.resetPassword = async (req, res, next) => {
  try {
    const { email, code, newPassword } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (!user.otp || !user.otpExpiry || user.otpExpiry < new Date() || user.otp !== code) {
      return res.status(400).json({ success: false, message: 'Invalid or expired verification code' });
    }

    user.password = newPassword;
    user.otp = null;
    user.otpExpiry = null;
    await user.save();

    console.log(`[User Activity] Password reset completed for: ${user.username}`);

    return res.json({
      success: true,
      message: 'Password has been reset successfully. Please log in with your new password.'
    });
  } catch (error) {
    next(error);
  }
};

// Get profile
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });
    return res.json({
      success: true,
      user
    });
  } catch (error) {
    next(error);
  }
};
