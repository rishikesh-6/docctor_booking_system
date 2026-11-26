const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true,
  },
  appointmentDate: {
    type: String, // Format "YYYY-MM-DD"
    required: true,
  },
  startTime: {
    type: String, // e.g. "09:30"
    required: true,
  },
  endTime: {
    type: String, // e.g. "10:00"
    required: true,
  },
  reason: {
    type: String,
    default: 'General Checkup',
  },
  status: {
    type: String,
    enum: ['Pending', 'Confirmed', 'Rejected', 'Cancelled', 'Completed'],
    default: 'Confirmed',
  },
  paymentStatus: {
    type: String,
    enum: ['Paid', 'Pending', 'Failed', 'Refunded'],
    default: 'Pending',
  },
  fee: {
    type: Number,
    default: 50,
  },
  notes: {
    type: String,
    default: '',
  },
  cancelledBy: {
    type: String,
    enum: ['patient', 'doctor', 'admin', null],
    default: null,
  },
  cancellationReason: {
    type: String,
    default: '',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Index to quickly query slots and prevent duplicates
appointmentSchema.index({ doctorId: 1, appointmentDate: 1, startTime: 1 });

module.exports = mongoose.model('Appointment', appointmentSchema);
