const mongoose = require('mongoose');

const availabilitySchema = new mongoose.Schema({
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true,
  },
  date: {
    type: String, // "YYYY-MM-DD"
    required: true,
  },
  isAvailable: {
    type: Boolean,
    default: true,
  },
  startTime: {
    type: String,
    default: '09:00',
  },
  endTime: {
    type: String,
    default: '17:00',
  },
  blockedSlots: {
    type: [String], // Array of "HH:MM" e.g. ["10:30", "11:00"]
    default: [],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

availabilitySchema.index({ doctorId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Availability', availabilitySchema);
