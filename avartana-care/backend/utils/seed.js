require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const { Therapy, Prescription, Attendance, Bed, Notification, Center } = require('../models/index');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/avartana_care';

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear existing data
  await Promise.all([
    User.deleteMany({}), Appointment.deleteMany({}), Therapy.deleteMany({}),
    Prescription.deleteMany({}), Attendance.deleteMany({}), Bed.deleteMany({}),
    Notification.deleteMany({}), Center.deleteMany({})
  ]);

  // Create Center
  const center = await Center.create({
    name: 'Avartana Care - Main Center',
    address: '42 Wellness Avenue, Koramangala',
    city: 'Bangalore', state: 'Karnataka', phone: '+91-8012345678',
    email: 'main@avartanacare.com', totalBeds: 20, availableBeds: 15,
    facilities: ['Panchakarma Suite', 'Yoga Hall', 'Consultation Rooms', 'Herbal Pharmacy']
  });

  // Create Therapies
  const therapies = await Therapy.insertMany([
    { name: 'Shirodhara', category: 'Shirodhara', description: 'Continuous oil stream on forehead for stress relief', duration: 14, sessionDuration: 45, sessionsPerDay: 1, benefits: ['Stress relief', 'Insomnia', 'Headache', 'Anxiety'], recommendedFor: ['Vata', 'Pitta'], price: 1500 },
    { name: 'Panchakarma Detox', category: 'Panchakarma', description: 'Complete 5-action detoxification therapy', duration: 21, sessionDuration: 90, sessionsPerDay: 2, benefits: ['Deep detox', 'Immunity boost', 'Weight loss'], recommendedFor: ['Kapha', 'Tridosha'], price: 3000 },
    { name: 'Abhyanga', category: 'Abhyanga', description: 'Full body warm oil massage', duration: 7, sessionDuration: 60, sessionsPerDay: 1, benefits: ['Joint pain', 'Circulation', 'Skin health'], recommendedFor: ['Vata'], price: 1200 },
    { name: 'Nasyam', category: 'Other', description: 'Nasal therapy with medicated oils', duration: 7, sessionDuration: 30, sessionsPerDay: 1, benefits: ['Sinusitis', 'Migraine', 'Memory'], recommendedFor: ['Kapha', 'Vata'], price: 800 },
    { name: 'Kati Basti', category: 'Basti', description: 'Warm oil treatment for lower back pain', duration: 10, sessionDuration: 45, sessionsPerDay: 1, benefits: ['Back pain', 'Sciatica', 'Disc issues'], recommendedFor: ['Vata'], price: 1000 }
  ]);

  // Create Admin
  const admin = await User.create({
    name: 'Dr. Rajesh Kumar', email: 'admin@avartanacare.com', password: 'Admin@123',
    role: 'admin', phone: '+91-9876543210'
  });

  // Create Doctors
  const doctors = await User.insertMany([
    {
      name: 'Dr. Meera Nair', email: 'doctor@avartanacare.com', password: 'Doctor@123',
      role: 'doctor', phone: '+91-9876543211',
      doctorProfile: {
        specialization: 'Panchakarma Specialist', qualification: 'BAMS, MD (Ayurveda)',
        experience: 12, licenseNumber: 'KAR-AYU-2012-1234',
        assignedCenter: center._id, consultationFee: 500,
        bio: 'Expert in traditional Panchakarma therapies with 12 years of experience.',
        availability: [
          { day: 'Monday', startTime: '09:00', endTime: '17:00', isAvailable: true },
          { day: 'Tuesday', startTime: '09:00', endTime: '17:00', isAvailable: true },
          { day: 'Wednesday', startTime: '09:00', endTime: '17:00', isAvailable: true },
          { day: 'Thursday', startTime: '09:00', endTime: '17:00', isAvailable: true },
          { day: 'Friday', startTime: '09:00', endTime: '14:00', isAvailable: true }
        ]
      }
    },
    {
      name: 'Dr. Arjun Sharma', email: 'doctor2@avartanacare.com', password: 'Doctor@123',
      role: 'doctor', phone: '+91-9876543212',
      doctorProfile: {
        specialization: 'Marma Therapy & Yoga', qualification: 'BAMS, PhD (Yoga)',
        experience: 8, licenseNumber: 'KAR-AYU-2016-5678',
        assignedCenter: center._id, consultationFee: 400,
        bio: 'Specialized in Marma therapy and therapeutic yoga.',
        availability: [
          { day: 'Monday', startTime: '10:00', endTime: '18:00', isAvailable: true },
          { day: 'Wednesday', startTime: '10:00', endTime: '18:00', isAvailable: true },
          { day: 'Friday', startTime: '10:00', endTime: '18:00', isAvailable: true },
          { day: 'Saturday', startTime: '09:00', endTime: '13:00', isAvailable: true }
        ]
      }
    }
  ]);

  // Update center manager
  await Center.findByIdAndUpdate(center._id, { manager: admin._id });

  // Create Patients
  const patients = await User.insertMany([
    {
      name: 'Priya Krishnan', email: 'patient@avartanacare.com', password: 'Patient@123',
      role: 'patient', phone: '+91-9876543213',
      patientProfile: {
        dateOfBirth: new Date('1988-05-15'), gender: 'Female', bloodGroup: 'B+',
        address: 'Indiranagar, Bangalore', dosha: 'Vata',
        currentTherapy: therapies[0]._id, therapyProgress: 65,
        assignedDoctor: doctors[0]._id,
        medicalHistory: ['Migraine', 'Anxiety'], allergies: ['Nuts'],
        preferredLanguage: 'en'
      }
    },
    {
      name: 'Rahul Menon', email: 'patient2@avartanacare.com', password: 'Patient@123',
      role: 'patient', phone: '+91-9876543214',
      patientProfile: {
        dateOfBirth: new Date('1975-11-22'), gender: 'Male', bloodGroup: 'O+',
        address: 'Whitefield, Bangalore', dosha: 'Kapha',
        currentTherapy: therapies[1]._id, therapyProgress: 30,
        assignedDoctor: doctors[1]._id,
        medicalHistory: ['Obesity', 'Hypertension'], allergies: []
      }
    },
    {
      name: 'Anitha Reddy', email: 'patient3@avartanacare.com', password: 'Patient@123',
      role: 'patient', phone: '+91-9876543215',
      patientProfile: {
        dateOfBirth: new Date('1992-03-10'), gender: 'Female', bloodGroup: 'A+',
        address: 'Koramangala, Bangalore', dosha: 'Pitta',
        currentTherapy: therapies[2]._id, therapyProgress: 80,
        assignedDoctor: doctors[0]._id,
        medicalHistory: ['Skin issues', 'Acid reflux'], allergies: ['Dairy']
      }
    }
  ]);

  // Create Beds
  const bedData = [];
  for (let i = 1; i <= 20; i++) {
    bedData.push({
      bedNumber: `B${String(i).padStart(2, '0')}`,
      center: center._id,
      room: `Room ${Math.ceil(i / 4)}`,
      floor: i <= 10 ? 'Ground' : 'First',
      type: i <= 15 ? 'therapy' : i <= 18 ? 'consultation' : 'rest',
      status: i <= 5 ? 'occupied' : i === 6 ? 'maintenance' : 'available',
      currentPatient: i <= 3 ? patients[i-1]?._id : null,
      features: ['AC', 'Privacy Curtain', i <= 10 ? 'Drip Stand' : 'Adjustable Headrest']
    });
  }
  const beds = await Bed.insertMany(bedData);

  // Create Appointments
  const today = new Date();
  const appointments = await Appointment.insertMany([
    {
      patient: patients[0]._id, doctor: doctors[0]._id, therapy: therapies[0]._id,
      center: center._id, bed: beds[0]._id,
      date: new Date(today.getTime() + 24*60*60*1000), startTime: '10:00', endTime: '10:45',
      status: 'confirmed', type: 'therapy', notes: 'Continue Shirodhara - Day 9',
      createdBy: admin._id
    },
    {
      patient: patients[1]._id, doctor: doctors[1]._id, therapy: therapies[1]._id,
      center: center._id, bed: beds[3]._id,
      date: new Date(today.getTime() + 2*24*60*60*1000), startTime: '11:00', endTime: '12:30',
      status: 'scheduled', type: 'therapy', createdBy: admin._id
    },
    {
      patient: patients[2]._id, doctor: doctors[0]._id, therapy: therapies[2]._id,
      center: center._id,
      date: new Date(today.getTime() - 24*60*60*1000), startTime: '09:00', endTime: '10:00',
      status: 'completed', type: 'therapy', sessionNotes: 'Excellent response to treatment.',
      createdBy: admin._id
    },
    {
      patient: patients[0]._id, doctor: doctors[0]._id,
      center: center._id,
      date: new Date(today.getTime() + 3*24*60*60*1000), startTime: '14:00', endTime: '15:00',
      status: 'scheduled', type: 'consultation', createdBy: admin._id
    }
  ]);

  // Create Prescriptions
  await Prescription.insertMany([
    {
      patient: patients[0]._id, doctor: doctors[0]._id, appointment: appointments[0]._id,
      medicines: [
        { name: 'Ashwagandha Churna', dosage: '5g', frequency: 'Twice daily', duration: '30 days', timing: 'before-meal', notes: 'With warm milk' },
        { name: 'Brahmi Oil (External)', dosage: '5ml', frequency: 'Once daily', duration: '14 days', timing: 'bedtime', notes: 'Apply on scalp' }
      ],
      therapyPlan: { therapy: therapies[0]._id, startDate: new Date(today.getTime() - 8*24*60*60*1000), endDate: new Date(today.getTime() + 6*24*60*60*1000), frequency: 'Daily', specialInstructions: 'Avoid screens after Shirodhara' },
      dietaryAdvice: ['Warm foods only', 'No cold drinks', 'Ghee with meals', 'Early dinner before 7 PM'],
      lifestyleAdvice: ['10 PM bedtime', 'Morning walk 30 min', 'Pranayama daily'],
      restrictions: ['No caffeine', 'No spicy food', 'Avoid stress'],
      followUpDate: new Date(today.getTime() + 14*24*60*60*1000),
      notes: 'Patient showing good progress. Continue therapy.'
    }
  ]);

  // Create Attendance
  const attendanceData = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(today.getTime() - i*24*60*60*1000);
    attendanceData.push({
      doctor: doctors[0]._id, date: d,
      status: i === 2 ? 'absent' : i === 5 ? 'half-day' : 'present',
      checkIn: i !== 2 ? '09:05' : undefined, checkOut: i !== 2 ? (i === 5 ? '13:00' : '17:30') : undefined,
      markedBy: admin._id
    });
    attendanceData.push({
      doctor: doctors[1]._id, date: d,
      status: ['present', 'present', 'present', 'absent', 'present', 'present', 'present'][i],
      checkIn: i !== 3 ? '10:00' : undefined, checkOut: i !== 3 ? '18:00' : undefined,
      markedBy: admin._id
    });
  }
  await Attendance.insertMany(attendanceData);

  // Create Notifications
  await Notification.insertMany([
    { recipient: patients[0]._id, title: 'Session Reminder', message: 'Your Shirodhara session is tomorrow at 10:00 AM', type: 'reminder', priority: 'high' },
    { recipient: patients[0]._id, title: 'New Prescription', message: 'Dr. Meera has added a new prescription for you', type: 'prescription', priority: 'high' },
    { recipient: patients[0]._id, title: 'Therapy Progress', message: 'Great! You are 65% through your therapy plan', type: 'therapy', priority: 'medium' },
    { recipient: doctors[0]._id, title: 'New Patient Assigned', message: 'Anitha Reddy has been assigned to you', type: 'system', priority: 'medium' },
    { recipient: doctors[0]._id, title: 'Appointment Confirmed', message: 'Appointment with Priya Krishnan confirmed for tomorrow', type: 'appointment', priority: 'high' },
    { recipient: admin._id, title: 'Bed Maintenance Alert', message: 'Bed B06 requires maintenance check', type: 'alert', priority: 'high' },
    { recipient: admin._id, title: 'New Patient Registration', message: 'Anitha Reddy has registered as a new patient', type: 'system', priority: 'low' }
  ]);

  console.log('\n✅ Seed complete!\n');
  console.log('🔐 Login Credentials:');
  console.log('  Admin:   admin@avartanacare.com  / Admin@123');
  console.log('  Doctor:  doctor@avartanacare.com / Doctor@123');
  console.log('  Patient: patient@avartanacare.com / Patient@123\n');

  await mongoose.disconnect();
}

seed().catch(console.error);
