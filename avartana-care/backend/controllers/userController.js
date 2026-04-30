const User = require('../models/User');

// Get all users (Admin)
const getAllUsers = async (req, res) => {
  try {
    const { role, isActive, page = 1, limit = 20, search } = req.query;
    const query = {};
    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (search) query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];

    const users = await User.find(query)
      .select('-password')
      .populate('patientProfile.assignedDoctor', 'name')
      .populate('patientProfile.currentTherapy', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await User.countDocuments(query);
    res.json({ success: true, users, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get user by ID
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('patientProfile.assignedDoctor', 'name email doctorProfile')
      .populate('patientProfile.currentTherapy', 'name category duration');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Update user
const updateUser = async (req, res) => {
  try {
    const { name, phone, patientProfile, doctorProfile } = req.body;
    const updateData = { name, phone, updatedAt: Date.now() };

    if (patientProfile) updateData.patientProfile = patientProfile;
    if (doctorProfile) updateData.doctorProfile = doctorProfile;

    const user = await User.findByIdAndUpdate(req.params.id, { $set: updateData }, { new: true, runValidators: true }).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Toggle user active status (Admin)
const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    user.isActive = !user.isActive;
    await user.save({ validateBeforeSave: false });
    res.json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}`, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get doctors list
const getDoctors = async (req, res) => {
  try {
    const doctors = await User.find({ role: 'doctor', isActive: true }).select('-password');
    res.json({ success: true, doctors });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get doctor's patients
const getDoctorPatients = async (req, res) => {
  try {
    const doctorId = req.params.id || req.user._id;
    const patients = await User.find({
      role: 'patient',
      'patientProfile.assignedDoctor': doctorId
    }).select('-password').populate('patientProfile.currentTherapy', 'name category');
    res.json({ success: true, patients });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Assign doctor to patient
const assignDoctor = async (req, res) => {
  try {
    const { patientId, doctorId } = req.body;
    const patient = await User.findByIdAndUpdate(
      patientId,
      { 'patientProfile.assignedDoctor': doctorId },
      { new: true }
    ).select('-password');
    res.json({ success: true, patient });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAllUsers, getUserById, updateUser, toggleUserStatus, getDoctors, getDoctorPatients, assignDoctor };
