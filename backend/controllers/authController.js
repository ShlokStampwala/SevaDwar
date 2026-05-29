const User = require('../models/User');
const NGO = require('../models/NGO');
const Volunteer = require('../models/Volunteer');
const OTPVerification = require('../models/OTPVerification');
const generateToken = require('../utils/generateToken');
const sendEmail = require('../utils/email');
const crypto = require('crypto');

// Generate 6 digit OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// @desc    Register a User
// @route   POST /api/auth/register/user
// @access  Public
exports.registerUser = async (req, res, next) => {
  try {
    const { name, email, phone, password, address, city, state, pincode, profileImage } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ success: false, message: 'User already exists' });

    const user = await User.create({
      name, email, phone, password, address, city, state, pincode, profileImage, role: 'USER'
    });

    const token = generateToken(user._id, user.role);

    res.status(201).json({ success: true, token, user: { id: user._id, name: user.name, role: user.role } });
  } catch (error) {
    next(error);
  }
};

// @desc    Register an NGO
// @route   POST /api/auth/register/ngo
// @access  Public
exports.registerNGO = async (req, res, next) => {
  try {
    const { ngoName, email, phone, password, categories, description, address, city, state, pincode, location, upiId } = req.body;

    const ngoExists = await NGO.findOne({ email });
    if (ngoExists) return res.status(400).json({ success: false, message: 'NGO already exists' });

    const ngo = await NGO.create({
      ngoName, email, phone, password, categories, description, address, city, state, pincode, location, upiId
    });

    const token = generateToken(ngo._id, ngo.role);

    res.status(201).json({ success: true, token, ngo: { id: ngo._id, name: ngo.ngoName, role: ngo.role } });
  } catch (error) {
    next(error);
  }
};

// @desc    Register a Volunteer
// @route   POST /api/auth/register/volunteer
// @access  Public
exports.registerVolunteer = async (req, res, next) => {
  try {
    const { name, email, phone, password, address, city, state, vehicleType, location } = req.body;

    const volunteerExists = await Volunteer.findOne({ email });
    if (volunteerExists) return res.status(400).json({ success: false, message: 'Volunteer already exists' });

    const volunteer = await Volunteer.create({
      name, email, phone, password, address, city, state, vehicleType, location
    });

    const token = generateToken(volunteer._id, volunteer.role);

    res.status(201).json({ success: true, token, volunteer: { id: volunteer._id, name: volunteer.name, role: volunteer.role } });
  } catch (error) {
    next(error);
  }
};

// @desc    Login User/NGO/Volunteer
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password || !role) {
      return res.status(400).json({ success: false, message: 'Please provide email, password and role' });
    }

    let user;
    if (role === 'USER') user = await User.findOne({ email }).select('+password');
    else if (role === 'NGO') user = await NGO.findOne({ email }).select('+password');
    else if (role === 'VOLUNTEER') user = await Volunteer.findOne({ email }).select('+password');
    else return res.status(400).json({ success: false, message: 'Invalid role' });

    if (!user) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const isMatch = await user.matchPassword(password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const token = generateToken(user._id, user.role);
    res.status(200).json({ success: true, token, user: { id: user._id, role: user.role } });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin Login
// @route   POST /api/auth/:adminSecret/admin-login
// @access  Public (Only with secret URL)
exports.adminLogin = async (req, res, next) => {
  try {
    const { adminSecret } = req.params;
    const { email, password } = req.body;

    // Check if the secret matches the env variable
    if (adminSecret !== process.env.ADMIN_LOGIN_SECRET) {
      return res.status(404).json({ success: false, message: 'Not Found' });
    }

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const admin = await User.findOne({ email, role: 'ADMIN' }).select('+password');
    if (!admin) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const isMatch = await admin.matchPassword(password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const token = generateToken(admin._id, admin.role);
    res.status(200).json({ success: true, token, admin: { id: admin._id, role: admin.role, name: admin.name } });
  } catch (error) {
    next(error);
  }
};

// @desc    Forgot Password
// @route   POST /api/auth/forgotpassword
// @access  Public
exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    let account = await User.findOne({ email });
    if (!account) account = await NGO.findOne({ email });
    if (!account) account = await Volunteer.findOne({ email });

    if (!account) return res.status(404).json({ success: false, message: 'There is no user with that email' });

    const otp = generateOTP();
    await OTPVerification.deleteMany({ email });
    await OTPVerification.create({ email, otp });

    const message = `Your password reset OTP is ${otp}. It is valid for 10 minutes.`;

    try {
      await sendEmail({
        email: account.email,
        subject: 'Password Reset OTP',
        message
      });
      res.status(200).json({ success: true, message: 'OTP sent to email' });
    } catch (err) {
      console.log(err);
      res.status(500).json({ success: false, message: 'Email could not be sent' });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Reset Password
// @route   PUT /api/auth/resetpassword
// @access  Public
exports.resetPassword = async (req, res, next) => {
  try {
    const { email, otp, newPassword } = req.body;

    const otpRecord = await OTPVerification.findOne({ email, otp });
    if (!otpRecord) return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });

    let account = await User.findOne({ email });
    let modelType = 'User';
    if (!account) {
      account = await NGO.findOne({ email });
      modelType = 'NGO';
    }
    if (!account) {
      account = await Volunteer.findOne({ email });
      modelType = 'Volunteer';
    }

    if (!account) return res.status(404).json({ success: false, message: 'Account not found' });

    account.password = newPassword;
    await account.save();

    await OTPVerification.deleteMany({ email });

    const token = generateToken(account._id, account.role);
    res.status(200).json({ success: true, token, message: 'Password reset successful' });
  } catch (error) {
    next(error);
  }
};
