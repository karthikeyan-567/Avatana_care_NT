const mongoose = require('mongoose');

// Therapy Model
const therapySchema = new mongoose.Schema({
  name: { type: String, required: true },
  nameHindi: String,
  nameMalayalam: String,
  category: {
    type: String,
    enum: ['Panchakarma', 'Rasayana', 'Yoga', 'Abhyanga', 'Shirodhara', 'Swedana', 'Basti', 'Other'],
    required: true
  },
  description: String,
  duration: { type: Number, required: true }, // days
  sessionDuration: { type: Number, default: 60 }, // minutes per session
  sessionsPerDay: { type: Number, default: 1 },
  totalSessions: Number,
  benefits: [String],
  contraindications: [String],
  recommendedFor: [String], // dosha types
  price: Number,
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

// Prescription Model
const prescriptionSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },

  medicines: [{
    name: String,
    dosage: String,
    frequency: String,
    duration: String,
    timing: { type: String, enum: ['before-meal', 'after-meal', 'with-meal', 'bedtime'] },
    notes: String
  }],

  therapyPlan: {
    therapy: { type: mongoose.Schema.Types.ObjectId, ref: 'Therapy' },
    startDate: Date,
    endDate: Date,
    frequency: String,
    specialInstructions: String
  },

  dietaryAdvice: [String],
  lifestyleAdvice: [String],
  restrictions: [String],
  followUpDate: Date,
  notes: String,

  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Attendance Model
const attendanceSchema = new mongoose.Schema({
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  status: { type: String, enum: ['present', 'absent', 'half-day', 'leave'], required: true },
  checkIn: String,
  checkOut: String,
  leaveType: { type: String, enum: ['sick', 'casual', 'vacation', 'emergency'] },
  leaveReason: String,
  notes: String,
  markedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

// Bed Model
const bedSchema = new mongoose.Schema({
  bedNumber: { type: String, required: true },
  center: { type: mongoose.Schema.Types.ObjectId, ref: 'Center', required: true },
  room: String,
  floor: String,
  type: { type: String, enum: ['therapy', 'consultation', 'rest', 'emergency'], default: 'therapy' },
  status: { type: String, enum: ['available', 'occupied', 'maintenance', 'reserved'], default: 'available' },
  currentPatient: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  currentAppointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
  features: [String],
  notes: String,
  lastCleaned: Date,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Notification Model
const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: {
    type: String,
    enum: ['appointment', 'prescription', 'therapy', 'alert', 'system', 'reminder'],
    default: 'system'
  },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  isRead: { type: Boolean, default: false },
  actionUrl: String,
  metadata: mongoose.Schema.Types.Mixed,
  createdAt: { type: Date, default: Date.now }
});

// Center Model
const centerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  address: String,
  city: String,
  state: String,
  phone: String,
  email: String,
  manager: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  totalBeds: { type: Number, default: 0 },
  availableBeds: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  operatingHours: {
    open: { type: String, default: '08:00' },
    close: { type: String, default: '20:00' }
  },
  facilities: [String],
  createdAt: { type: Date, default: Date.now }
});

module.exports = {
  Therapy: mongoose.model('Therapy', therapySchema),
  Prescription: mongoose.model('Prescription', prescriptionSchema),
  Attendance: mongoose.model('Attendance', attendanceSchema),
  Bed: mongoose.model('Bed', bedSchema),
  Notification: mongoose.model('Notification', notificationSchema),
  Center: mongoose.model('Center', centerSchema)
};
