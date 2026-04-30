const jwt  = require('jsonwebtoken');
const User = require('../models/User');
const { Notification } = require('../models/index');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'avartana_secret', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// POST /api/auth/register
const register = async (req, res) => {
  try {
    const { name, email, password, role, phone, patientProfile, doctorProfile } = req.body;

    if (await User.findOne({ email }))
      return res.status(400).json({ success: false, message: 'Email already registered' });

    const user = await User.create({
      name, email, password,
      role: role || 'patient',
      phone,
      patientProfile: (role === 'patient' || !role) ? (patientProfile || { preferredLanguage: 'en' }) : undefined,
      doctorProfile:  role === 'doctor' ? doctorProfile : undefined,
    });

    await Notification.create({
      recipient: user._id,
      title: 'Welcome to Avartana Care',
      message: 'Namaste ' + name + '! Your account has been created successfully.',
      type: 'system',
      priority: 'low',
    });

    const token = generateToken(user._id);
    res.status(201).json({ success: true, token, user: user.toJSON() });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/auth/login
// Accepts { email, password } — role field is IGNORED (resolved from DB)
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Email and password are required' });

    const user = await User.findOne({ email }).select('+password');
    if (!user)
      return res.status(401).json({ success: false, message: 'Invalid email or password' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch)
      return res.status(401).json({ success: false, message: 'Invalid email or password' });

    if (!user.isActive)
      return res.status(403).json({ success: false, message: 'Your account has been deactivated. Contact admin.' });

    user.lastLogin = Date.now();
    await user.save({ validateBeforeSave: false });

    const token = generateToken(user._id);
    res.json({ success: true, token, user: user.toJSON() });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('patientProfile.currentTherapy', 'name category duration')
      .populate('patientProfile.assignedDoctor', 'name email doctorProfile');
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/auth/change-password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch)
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });

    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { register, login, getMe, changePassword };
