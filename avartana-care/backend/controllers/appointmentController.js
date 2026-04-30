const Appointment = require('../models/Appointment');
const User = require('../models/User');
const { Notification, Bed } = require('../models/index');

// Get appointments
const getAppointments = async (req, res) => {
  try {
    const { status, date, doctorId, patientId, page = 1, limit = 20 } = req.query;
    const query = {};

    if (req.user.role === 'patient') query.patient = req.user._id;
    else if (req.user.role === 'doctor') query.doctor = req.user._id;

    if (status) query.status = status;
    if (doctorId) query.doctor = doctorId;
    if (patientId) query.patient = patientId;
    if (date) {
      const d = new Date(date);
      query.date = { $gte: new Date(d.setHours(0,0,0,0)), $lte: new Date(d.setHours(23,59,59,999)) };
    }

    const appointments = await Appointment.find(query)
      .populate('patient', 'name email phone avatar patientProfile.dosha')
      .populate('doctor', 'name email doctorProfile.specialization')
      .populate('therapy', 'name category')
      .populate('bed', 'bedNumber room')
      .sort({ date: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Appointment.countDocuments(query);
    res.json({ success: true, appointments, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Create appointment
const createAppointment = async (req, res) => {
  try {
    const { patient, doctor, therapy, center, date, startTime, endTime, type, notes } = req.body;

    // Check doctor availability
    const conflict = await Appointment.findOne({
      doctor,
      date: new Date(date),
      startTime,
      status: { $nin: ['cancelled', 'no-show'] }
    });
    if (conflict) return res.status(400).json({ success: false, message: 'Doctor not available at this time' });

    // Auto-assign available bed
    let bed = null;
    if (center) {
      bed = await Bed.findOne({ center, status: 'available', type: 'therapy' });
      if (bed) { bed.status = 'reserved'; await bed.save(); }
    }

    const appointment = await Appointment.create({
      patient, doctor, therapy, center, bed: bed?._id,
      date: new Date(date), startTime, endTime, type, notes,
      createdBy: req.user._id
    });

    // Notify patient
    await Notification.create({
      recipient: patient,
      title: 'Appointment Scheduled',
      message: `Your appointment is confirmed for ${new Date(date).toDateString()} at ${startTime}`,
      type: 'appointment',
      priority: 'high',
      metadata: { appointmentId: appointment._id }
    });

    const populated = await Appointment.findById(appointment._id)
      .populate('patient', 'name email')
      .populate('doctor', 'name doctorProfile.specialization')
      .populate('therapy', 'name');

    res.status(201).json({ success: true, appointment: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Update appointment
const updateAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(req.params.id, { ...req.body, updatedAt: Date.now() }, { new: true })
      .populate('patient', 'name email')
      .populate('doctor', 'name');

    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

    // If completed, update therapy progress
    if (req.body.status === 'completed') {
      const patient = await User.findById(appointment.patient._id);
      if (patient && patient.patientProfile.therapyProgress < 100) {
        patient.patientProfile.therapyProgress = Math.min(100, patient.patientProfile.therapyProgress + 10);
        await patient.save({ validateBeforeSave: false });
      }

      // Free the bed
      if (appointment.bed) {
        await Bed.findByIdAndUpdate(appointment.bed, { status: 'available', currentPatient: null, currentAppointment: null });
      }
    }

    res.json({ success: true, appointment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Cancel appointment
const cancelAppointment = async (req, res) => {
  try {
    const { reason } = req.body;
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status: 'cancelled', cancelReason: reason },
      { new: true }
    );
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

    if (appointment.bed) {
      await Bed.findByIdAndUpdate(appointment.bed, { status: 'available', currentPatient: null });
    }

    await Notification.create({
      recipient: appointment.patient,
      title: 'Appointment Cancelled',
      message: `Your appointment on ${new Date(appointment.date).toDateString()} has been cancelled.`,
      type: 'appointment',
      priority: 'high'
    });

    res.json({ success: true, appointment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get upcoming appointments
const getUpcoming = async (req, res) => {
  try {
    const query = { date: { $gte: new Date() }, status: { $in: ['scheduled', 'confirmed'] } };
    if (req.user.role === 'patient') query.patient = req.user._id;
    if (req.user.role === 'doctor') query.doctor = req.user._id;

    const appointments = await Appointment.find(query)
      .populate('patient', 'name avatar')
      .populate('doctor', 'name doctorProfile.specialization')
      .populate('therapy', 'name')
      .sort({ date: 1 })
      .limit(5);

    res.json({ success: true, appointments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAppointments, createAppointment, updateAppointment, cancelAppointment, getUpcoming };
