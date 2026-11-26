const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
  specialization: {
    type: String,
    required: [true, 'Please specify specialization'],
    trim: true,
  },
  qualification: {
    type: String,
    required: [true, 'Please specify qualification (e.g. MBBS, MD)'],
  },
  experience: {
    type: Number,
    required: [true, 'Please specify years of experience'],
    min: 0,
  },
  consultationFee: {
    type: Number,
    required: [true, 'Please specify consultation fee in USD or local currency'],
    min: 0,
  },
  about: {
    type: String,
    default: '',
  },
  profileImage: {
    type: String,
    default: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=300',
  },
  clinicAddress: {
    street: { type: String, default: '' },
    city: { type: String, default: 'Metropolis' },
    state: { type: String, default: '' },
    zipCode: { type: String, default: '' },
    hospitalName: { type: String, default: 'City Care Hospital' },
  },
  availableDays: {
    type: [String],
    default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  },
  workingHours: {
    start: { type: String, default: '09:00' }, // "09:00"
    end: { type: String, default: '17:00' },   // "17:00"
    breakStart: { type: String, default: '13:00' },
    breakEnd: { type: String, default: '14:00' },
  },
  appointmentDuration: {
    type: Number,
    default: 30, // in minutes
  },
  verificationStatus: {
    type: String,
    enum: ['pending', 'verified', 'rejected'],
    default: 'verified', // can be toggled by Admin
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  averageRating: {
    type: Number,
    default: 4.8,
  },
  totalReviews: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Doctor', doctorSchema);
