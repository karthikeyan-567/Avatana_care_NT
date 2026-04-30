const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  role: { type: String, enum: ['patient', 'doctor', 'admin'], required: true },
  phone: { type: String },
  avatar: { type: String, default: '' },
  isActive: { type: Boolean, default: true },

  // Patient-specific
  patientProfile: {
    dateOfBirth: Date,
    gender: { type: String, enum: ['Male', 'Female', 'Other'] },
    bloodGroup: String,
    address: String,
    dosha: { type: String, enum: ['Vata', 'Pitta', 'Kapha', 'Tridosha'] },
    currentTherapy: { type: mongoose.Schema.Types.ObjectId, ref: 'Therapy' },
    therapyProgress: { type: Number, default: 0, min: 0, max: 100 },
    assignedDoctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    emergencyContact: { name: String, phone: String, relation: String },
    medicalHistory: [String],
    allergies: [String],
    preferredLanguage: { type: String, default: 'en' }
  },

  // Doctor-specific
  doctorProfile: {
    specialization: String,
    qualification: String,
    experience: Number,
    licenseNumber: String,
    assignedCenter: { type: mongoose.Schema.Types.ObjectId, ref: 'Center' },
    availability: [{
      day: String,
      startTime: String,
      endTime: String,
      isAvailable: { type: Boolean, default: true }
    }],
    consultationFee: Number,
    bio: String
  },

  firebaseUid: { type: String },
  lastLogin: Date,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  this.updatedAt = Date.now();
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
