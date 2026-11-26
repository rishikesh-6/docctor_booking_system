const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Availability = require('../models/Availability');
const Notification = require('../models/Notification');
const sendEmail = require('../utils/sendEmail');
const { notifyDoctor, notifyUser } = require('../utils/socket');

// Helper to convert "HH:MM" to minutes from midnight
const timeToMinutes = (timeStr) => {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
};

// Helper to convert minutes from midnight to "HH:MM"
const minutesToTime = (totalMinutes) => {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
};

// @desc    Get available slots for a doctor on a specific date
// @route   GET /api/appointments/available-slots
// @access  Public
exports.getAvailableSlots = async (req, res, next) => {
  try {
    const { doctorId, date } = req.query;

    if (!doctorId || !date) {
      return res.status(400).json({ success: false, message: 'Please provide doctorId and date (YYYY-MM-DD)' });
    }

    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isActive) {
      return res.status(404).json({ success: false, message: 'Doctor not found or inactive' });
    }

    // Check if the selected date is in the past
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    if (date < todayStr) {
      return res.status(200).json({ success: true, slots: [], message: 'Cannot book appointments in the past' });
    }

    // Check doctor available days (e.g., Monday, Tuesday...)
    const dateObj = new Date(date + 'T00:00:00');
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const selectedDayName = daysOfWeek[dateObj.getDay()];

    if (!doctor.availableDays.includes(selectedDayName)) {
      return res.status(200).json({
        success: true,
        slots: [],
        message: `Doctor is not available on ${selectedDayName}s`,
      });
    }

    // Check specific availability overrides
    const specificAvail = await Availability.findOne({ doctorId, date });
    if (specificAvail && specificAvail.isAvailable === false) {
      return res.status(200).json({
        success: true,
        slots: [],
        message: 'Doctor is unavailable on this date',
      });
    }

    // Determine start and end times
    const startStr = specificAvail?.startTime || doctor.workingHours.start || '09:00';
    const endStr = specificAvail?.endTime || doctor.workingHours.end || '17:00';
    const breakStartStr = doctor.workingHours.breakStart;
    const breakEndStr = doctor.workingHours.breakEnd;
    const slotDuration = doctor.appointmentDuration || 30;

    const startMinutes = timeToMinutes(startStr);
    const endMinutes = timeToMinutes(endStr);
    const breakStart = breakStartStr ? timeToMinutes(breakStartStr) : null;
    const breakEnd = breakEndStr ? timeToMinutes(breakEndStr) : null;

    // Fetch existing booked appointments for this doctor on this date
    // Ignore Rejected and Cancelled appointments
    const existingAppointments = await Appointment.find({
      doctorId,
      appointmentDate: date,
      status: { $in: ['Pending', 'Confirmed'] },
    });

    const bookedSlotStarts = new Set(existingAppointments.map((a) => a.startTime));
    const customBlockedSlots = new Set(specificAvail?.blockedSlots || []);

    // If date is today, disable past time slots
    const currentHour = today.getHours();
    const currentMinute = today.getMinutes();
    const currentTotalMinutes = currentHour * 60 + currentMinute;

    const slots = [];
    for (let current = startMinutes; current + slotDuration <= endMinutes; current += slotDuration) {
      // Check break time
      if (breakStart && breakEnd && current >= breakStart && current < breakEnd) {
        continue;
      }

      const slotStartTime = minutesToTime(current);
      const slotEndTime = minutesToTime(current + slotDuration);

      // Check if slot has already passed today
      const isPastTime = (date === todayStr && current <= currentTotalMinutes);

      const isBooked = bookedSlotStarts.has(slotStartTime);
      const isBlocked = customBlockedSlots.has(slotStartTime);

      slots.push({
        startTime: slotStartTime,
        endTime: slotEndTime,
        isAvailable: !isBooked && !isBlocked && !isPastTime,
        status: isBooked ? 'Booked' : isBlocked ? 'Blocked' : isPastTime ? 'Passed' : 'Available',
      });
    }

    res.status(200).json({
      success: true,
      doctorId,
      date,
      day: selectedDayName,
      slots,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Book an appointment
// @route   POST /api/appointments
// @access  Private/Patient
exports.bookAppointment = async (req, res, next) => {
  try {
    const { doctorId, appointmentDate, startTime, reason } = req.body;
    const patientId = req.user.id;

    if (!doctorId || !appointmentDate || !startTime) {
      return res.status(400).json({ success: false, message: 'Please provide doctorId, appointmentDate, and startTime' });
    }

    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isActive) {
      return res.status(404).json({ success: false, message: 'Doctor not found or inactive' });
    }

    // Prevent past date bookings
    const todayStr = new Date().toISOString().split('T')[0];
    if (appointmentDate < todayStr) {
      return res.status(400).json({ success: false, message: 'Cannot book appointments in past dates' });
    }

    const slotDuration = doctor.appointmentDuration || 30;
    const startMinutes = timeToMinutes(startTime);
    const endMinutes = startMinutes + slotDuration;
    const endTime = minutesToTime(endMinutes);

    // CRITICAL: Prevent double booking via atomic lookup & creation
    const existingConflict = await Appointment.findOne({
      doctorId,
      appointmentDate,
      startTime,
      status: { $in: ['Pending', 'Confirmed'] },
    });

    if (existingConflict) {
      return res.status(400).json({
        success: false,
        message: 'This appointment slot is already reserved. Please select another slot.',
      });
    }

    // Create the appointment
    const appointment = await Appointment.create({
      patientId,
      doctorId,
      appointmentDate,
      startTime,
      endTime,
      reason: reason || 'General consultation',
      status: 'Confirmed',
      paymentStatus: 'Pending',
      fee: doctor.consultationFee,
    });

    // Populate for response
    await appointment.populate([
      { path: 'patientId', select: 'name email phone' },
      { path: 'doctorId', select: 'name specialization consultationFee clinicAddress' },
    ]);

    // Create notifications for both Patient and Doctor
    const patientNotification = await Notification.create({
      userId: patientId,
      title: 'Appointment Booked Successfully',
      message: `Your appointment with Dr. ${doctor.name} on ${appointmentDate} at ${startTime} has been confirmed.`,
      type: 'appointment_booked',
      relatedAppointmentId: appointment._id,
    });

    const doctorNotification = await Notification.create({
      userId: doctor.userId,
      title: 'New Appointment Booking',
      message: `New appointment scheduled with ${req.user.name} on ${appointmentDate} at ${startTime}.`,
      type: 'appointment_booked',
      relatedAppointmentId: appointment._id,
    });

    // Socket.io real-time alerts
    notifyUser(patientId, 'new_notification', patientNotification);
    notifyDoctor(doctor._id, 'new_appointment', appointment);
    notifyUser(doctor.userId, 'new_notification', doctorNotification);

    // Send confirmation email (async)
    sendEmail({
      email: req.user.email,
      subject: `Appointment Confirmed - Dr. ${doctor.name}`,
      message: `Hello ${req.user.name},\n\nYour appointment with Dr. ${doctor.name} (${doctor.specialization}) is confirmed for ${appointmentDate} at ${startTime}.\nFee: $${doctor.consultationFee}.\n\nThank you for choosing DocCare!`,
    });

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully',
      data: appointment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user appointments (Patient's or Doctor's)
// @route   GET /api/appointments/my
// @access  Private
exports.getMyAppointments = async (req, res, next) => {
  try {
    let query = {};
    if (req.user.role === 'patient') {
      query.patientId = req.user.id;
    } else if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ userId: req.user.id });
      if (!doctor) {
        return res.status(404).json({ success: false, message: 'Doctor profile not found' });
      }
      query.doctorId = doctor._id;
    }

    const { status, date } = req.query;
    if (status && status !== 'All') {
      query.status = status;
    }
    if (date) {
      query.appointmentDate = date;
    }

    const appointments = await Appointment.find(query)
      .populate('patientId', 'name email phone gender dateOfBirth profileImage')
      .populate('doctorId', 'name specialization qualification consultationFee profileImage clinicAddress')
      .sort({ appointmentDate: -1, startTime: -1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single appointment details
// @route   GET /api/appointments/:id
// @access  Private
exports.getAppointmentById = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patientId', 'name email phone gender dateOfBirth profileImage')
      .populate('doctorId', 'name specialization qualification consultationFee profileImage clinicAddress');

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    // Role verification
    const isPatient = appointment.patientId._id.toString() === req.user.id;
    let isDoctor = false;
    if (req.user.role === 'doctor') {
      const doc = await Doctor.findOne({ userId: req.user.id });
      if (doc && doc._id.toString() === appointment.doctorId._id.toString()) {
        isDoctor = true;
      }
    }

    if (!isPatient && !isDoctor && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view this appointment' });
    }

    res.status(200).json({
      success: true,
      data: appointment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update appointment status (Doctor / Admin)
// @route   PUT /api/appointments/:id/status
// @access  Private/Doctor or Admin
exports.updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status, notes } = req.body;
    const appointment = await Appointment.findById(req.params.id)
      .populate('patientId', 'name email')
      .populate('doctorId', 'name');

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    appointment.status = status;
    if (notes) appointment.notes = notes;
    if (status === 'Completed') {
      appointment.paymentStatus = 'Paid';
    }

    await appointment.save();

    // Create notification for patient
    const notif = await Notification.create({
      userId: appointment.patientId._id,
      title: `Appointment ${status}`,
      message: `Your appointment with Dr. ${appointment.doctorId.name} on ${appointment.appointmentDate} has been updated to "${status}".`,
      type: status === 'Completed' ? 'appointment_completed' : 'system',
      relatedAppointmentId: appointment._id,
    });

    notifyUser(appointment.patientId._id, 'notification_update', notif);

    res.status(200).json({
      success: true,
      message: `Appointment updated to ${status}`,
      data: appointment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel appointment
// @route   PUT /api/appointments/:id/cancel
// @access  Private
exports.cancelAppointment = async (req, res, next) => {
  try {
    const { cancellationReason } = req.body;
    const appointment = await Appointment.findById(req.params.id)
      .populate('patientId', 'name email')
      .populate('doctorId', 'name userId');

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    if (appointment.status === 'Cancelled' || appointment.status === 'Completed') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel an appointment that is already ${appointment.status.toLowerCase()}`,
      });
    }

    appointment.status = 'Cancelled';
    appointment.cancelledBy = req.user.role;
    appointment.cancellationReason = cancellationReason || 'Cancelled by user';
    await appointment.save();

    // Notify counterpart
    const targetUserId = req.user.role === 'patient' ? appointment.doctorId.userId : appointment.patientId._id;
    const notif = await Notification.create({
      userId: targetUserId,
      title: 'Appointment Cancelled',
      message: `The appointment scheduled for ${appointment.appointmentDate} at ${appointment.startTime} was cancelled.`,
      type: 'appointment_cancelled',
      relatedAppointmentId: appointment._id,
    });

    notifyUser(targetUserId, 'appointment_cancelled', appointment);

    res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully',
      data: appointment,
    });
  } catch (error) {
    next(error);
  }
};
