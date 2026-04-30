const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  therapy: { type: mongoose.Schema.Types.ObjectId, ref: 'Therapy' },
  center: { type: mongoose.Schema.Types.ObjectId, ref: 'Center' },
  bed: { type: mongoose.Schema.Types.ObjectId, ref: 'Bed' },

  date: { type: Date, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  duration: { type: Number, default: 60 }, // minutes

  status: {
    type: String,
    enum: ['scheduled', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show'],
    default: 'scheduled'
  },

  type: {
    type: String,
    enum: ['consultation', 'therapy', 'follow-up', 'emergency'],
    default: 'therapy'
  },

  notes: String,
  cancelReason: String,
  reminderSent: { type: Boolean, default: false },

  vitals: {
    bp: String,
    pulse: Number,
    temperature: Number,
    weight: Number
  },

  sessionNotes: String,
  followUpDate: Date,

  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

appointmentSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Appointment', appointmentSchema);
