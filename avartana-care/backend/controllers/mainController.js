// Prescriptions Controller
const { Prescription, Attendance, Bed, Notification, Center } = require('../models/index');
const User = require('../models/User');
const Appointment = require('../models/Appointment');

// ========== PRESCRIPTIONS ==========
const getPrescriptions = async (req, res) => {
  try {
    const query = {};
    if (req.user.role === 'patient') query.patient = req.user._id;
    if (req.user.role === 'doctor') query.doctor = req.user._id;
    if (req.query.patientId) query.patient = req.query.patientId;

    const prescriptions = await Prescription.find(query)
      .populate('patient', 'name email')
      .populate('doctor', 'name doctorProfile.specialization')
      .populate('therapyPlan.therapy', 'name category')
      .sort({ createdAt: -1 });

    res.json({ success: true, prescriptions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const createPrescription = async (req, res) => {
  try {
    const prescription = await Prescription.create({ ...req.body, doctor: req.user._id });

    await Notification.create({
      recipient: req.body.patient,
      title: 'New Prescription Added',
      message: 'Your doctor has added a new prescription. Please check your prescriptions tab.',
      type: 'prescription',
      priority: 'high'
    });

    const populated = await Prescription.findById(prescription._id)
      .populate('patient', 'name').populate('doctor', 'name');
    res.status(201).json({ success: true, prescription: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const updatePrescription = async (req, res) => {
  try {
    const prescription = await Prescription.findByIdAndUpdate(
      req.params.id, { ...req.body, updatedAt: Date.now() }, { new: true }
    );
    res.json({ success: true, prescription });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ========== ATTENDANCE ==========
const getAttendance = async (req, res) => {
  try {
    const { month, year, doctorId } = req.query;
    const query = {};
    if (req.user.role === 'doctor') query.doctor = req.user._id;
    else if (doctorId) query.doctor = doctorId;

    if (month && year) {
      const start = new Date(year, month - 1, 1);
      const end = new Date(year, month, 0, 23, 59, 59);
      query.date = { $gte: start, $lte: end };
    }

    const attendance = await Attendance.find(query)
      .populate('doctor', 'name email')
      .sort({ date: -1 });
    res.json({ success: true, attendance });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const markAttendance = async (req, res) => {
  try {
    const { date, status, checkIn, checkOut, leaveType, leaveReason } = req.body;
    const doctorId = req.user.role === 'doctor' ? req.user._id : req.body.doctorId;

    const existing = await Attendance.findOne({ doctor: doctorId, date: new Date(date) });
    if (existing) {
      Object.assign(existing, { status, checkIn, checkOut, leaveType, leaveReason });
      await existing.save();
      return res.json({ success: true, attendance: existing, message: 'Attendance updated' });
    }

    const attendance = await Attendance.create({
      doctor: doctorId, date: new Date(date), status, checkIn, checkOut,
      leaveType, leaveReason, markedBy: req.user._id
    });
    res.status(201).json({ success: true, attendance });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ========== BEDS ==========
const getBeds = async (req, res) => {
  try {
    const { centerId, status } = req.query;
    const query = {};
    if (centerId) query.center = centerId;
    if (status) query.status = status;

    const beds = await Bed.find(query)
      .populate('currentPatient', 'name')
      .populate('center', 'name')
      .sort({ bedNumber: 1 });
    res.json({ success: true, beds });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const updateBed = async (req, res) => {
  try {
    const bed = await Bed.findByIdAndUpdate(req.params.id, { ...req.body, updatedAt: Date.now() }, { new: true })
      .populate('currentPatient', 'name');
    res.json({ success: true, bed });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const createBed = async (req, res) => {
  try {
    const bed = await Bed.create(req.body);
    res.status(201).json({ success: true, bed });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ========== NOTIFICATIONS ==========
const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ recipient: req.user._id })
      .sort({ createdAt: -1 }).limit(50);
    const unread = await Notification.countDocuments({ recipient: req.user._id, isRead: false });
    res.json({ success: true, notifications, unread });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const markNotificationRead = async (req, res) => {
  try {
    if (req.params.id === 'all') {
      await Notification.updateMany({ recipient: req.user._id }, { isRead: true });
    } else {
      await Notification.findByIdAndUpdate(req.params.id, { isRead: true });
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ========== ANALYTICS ==========
const getAnalytics = async (req, res) => {
  try {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      totalPatients, totalDoctors, totalAppointments, monthAppointments,
      completedThisMonth, bedsAvailable, bedsTotal
    ] = await Promise.all([
      User.countDocuments({ role: 'patient', isActive: true }),
      User.countDocuments({ role: 'doctor', isActive: true }),
      Appointment.countDocuments(),
      Appointment.countDocuments({ date: { $gte: monthStart } }),
      Appointment.countDocuments({ status: 'completed', date: { $gte: monthStart } }),
      Bed.countDocuments({ status: 'available' }),
      Bed.countDocuments()
    ]);

    // Weekly appointments
    const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);
    const weeklyAppointments = await Appointment.aggregate([
      { $match: { date: { $gte: weekAgo } } },
      { $group: { _id: { $dayOfWeek: '$date' }, count: { $sum: 1 } } },
      { $sort: { '_id': 1 } }
    ]);

    // Appointments by status
    const appointmentsByStatus = await Appointment.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Therapy distribution
    const therapyDist = await User.aggregate([
      { $match: { role: 'patient', 'patientProfile.dosha': { $exists: true } } },
      { $group: { _id: '$patientProfile.dosha', count: { $sum: 1 } } }
    ]);

    res.json({
      success: true,
      stats: {
        totalPatients, totalDoctors, totalAppointments, monthAppointments,
        completedThisMonth, bedsAvailable, bedsTotal,
        occupancyRate: bedsTotal ? Math.round(((bedsTotal - bedsAvailable) / bedsTotal) * 100) : 0
      },
      charts: { weeklyAppointments, appointmentsByStatus, therapyDist }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ========== AI ==========
const getAIRecommendations = async (req, res) => {
  try {
    const { patientId, symptoms, dosha } = req.body;

    // Placeholder AI logic (would call Vertex AI in production)
    const recommendations = {
      therapyRecommendations: getTherapyForDosha(dosha || 'Vata'),
      dietaryPlan: getDietaryPlan(dosha),
      lifestyleAdvice: getLifestyleAdvice(dosha),
      riskScore: Math.floor(Math.random() * 30) + 10,
      confidence: 0.87,
      aiModel: 'avartana-ayur-model-v1',
      disclaimer: 'AI recommendations are for reference only. Consult your doctor.'
    };

    res.json({ success: true, recommendations });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

function getTherapyForDosha(dosha) {
  const map = {
    Vata: ['Abhyanga', 'Shirodhara', 'Basti', 'Swedana'],
    Pitta: ['Virechana', 'Shirodhara', 'Nasya', 'Cooling herbs'],
    Kapha: ['Udvartana', 'Vamana', 'Nasya', 'Dry massage'],
    Tridosha: ['Panchakarma', 'Rasayana', 'Yoga therapy']
  };
  return map[dosha] || map.Vata;
}

function getDietaryPlan(dosha) {
  const map = {
    Vata: ['Warm, oily foods', 'Sweet, sour, salty tastes', 'Avoid cold/raw foods', 'Regular meal times'],
    Pitta: ['Cool, refreshing foods', 'Sweet, bitter, astringent tastes', 'Avoid spicy/fried foods', 'Coconut water daily'],
    Kapha: ['Light, dry foods', 'Pungent, bitter, astringent tastes', 'Avoid dairy/sweets', 'Honey in warm water'],
    Tridosha: ['Balanced diet', 'All six tastes', 'Seasonal eating', 'Mindful portions']
  };
  return map[dosha] || map.Vata;
}

function getLifestyleAdvice(dosha) {
  return [
    'Practice yoga 30 minutes daily',
    'Meditate for 15 minutes each morning',
    'Sleep before 10 PM',
    'Oil pulling every morning',
    'Drink warm water throughout the day'
  ];
}

// Centers
const getCenters = async (req, res) => {
  try {
    const centers = await Center.find({ isActive: true }).populate('manager', 'name email');
    res.json({ success: true, centers });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const createCenter = async (req, res) => {
  try {
    const center = await Center.create(req.body);
    res.status(201).json({ success: true, center });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getPrescriptions, createPrescription, updatePrescription,
  getAttendance, markAttendance,
  getBeds, updateBed, createBed,
  getNotifications, markNotificationRead,
  getAnalytics,
  getAIRecommendations,
  getCenters, createCenter
};
