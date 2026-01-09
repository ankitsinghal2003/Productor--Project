const User = require('../models/User');
const OTP = require('../models/OTP');
const { generateToken } = require('../utils/generateToken');
const { sendOTP } = require('../utils/sendOTP');


exports.signup = async (req, res, next) => {
  try {
    const { name, email, phone } = req.body;

    // Validate required fields
    if (!name || !email || !phone) {
      return res.status(400).json({ message: 'Please provide name, email, and phone number' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    // Validate phone format (10 digits)
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(phone)) {
      return res.status(400).json({ message: 'Phone number must be 10 digits' });
    }

    // Check if user already exists with this email
    const existingUserByEmail = await User.findOne({ email: email.toLowerCase() });
    if (existingUserByEmail) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Check if user already exists with this phone
    const existingUserByPhone = await User.findOne({ phone });
    if (existingUserByPhone) {
      return res.status(400).json({ message: 'Phone number already registered' });
    }

    // Create new user
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase(),
      phone
    });

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Save OTP to database
    await OTP.create({
      email: email.toLowerCase(),
      otp
    });

    // Send OTP
    await sendOTP(email, otp);

    res.status(201).json({
      message: 'Account created successfully! OTP sent to your email',
      userId: user._id
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Login or Register user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { emailOrPhone } = req.body;

    if (!emailOrPhone) {
      return res.status(400).json({ message: 'Email or phone number is required' });
    }

    // Check if it's email or phone
    const isEmail = emailOrPhone.includes('@');
    
    let user;
    if (isEmail) {
      user = await User.findOne({ email: emailOrPhone });
      if (!user) {
        user = await User.create({ email: emailOrPhone });
      }
    } else {
      user = await User.findOne({ phone: emailOrPhone });
      if (!user) {
        user = await User.create({ phone: emailOrPhone });
      }
    }

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Save OTP to database
    await OTP.create({
      email: isEmail ? emailOrPhone : user.email || emailOrPhone,
      otp
    });

    // Send OTP (you can integrate with SMS/Email service here)
    await sendOTP(emailOrPhone, otp);

    res.status(200).json({
      message: 'OTP sent successfully',
      userId: user._id
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Verify OTP
// @route   POST /api/auth/verify-otp
// @access  Public
exports.verifyOTP = async (req, res, next) => {
  try {
    const { emailOrPhone, otp } = req.body;

    if (!emailOrPhone || !otp) {
      return res.status(400).json({ message: 'Email/Phone and OTP are required' });
    }

    // Find user first to get the correct email for OTP lookup
    const isEmail = emailOrPhone.includes('@');
    let user = isEmail 
      ? await User.findOne({ email: emailOrPhone })
      : await User.findOne({ phone: emailOrPhone });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Find OTP record - use user's email or the provided emailOrPhone
    const emailForOTPLookup = isEmail ? emailOrPhone : (user.email || emailOrPhone);
    const otpRecord = await OTP.findOne({
      email: emailForOTPLookup,
      otp
    });

    if (!otpRecord) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    // Update user verification status
    user.isVerified = true;
    user.lastLogin = new Date();
    await user.save();

    // Delete OTP record
    await OTP.deleteOne({ _id: otpRecord._id });

    // Generate JWT token
    const token = generateToken(user._id);

    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        email: user.email,
        phone: user.phone,
        name: user.name
      }
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-__v');
    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
};