const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');

// @desc    Get Admin dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Private/Admin
exports.getAdminStats = async (req, res, next) => {
  try {
    const totalPatients = await User.countDocuments({ role: 'patient' });
    const totalDoctors = await Doctor.countDocuments();
    const verifiedDoctors = await Doctor.countDocuments({ verificationStatus: 'verified' });
    const pendingDoctors = await Doctor.countDocuments({ verificationStatus: 'pending' });

    const totalAppointments = await Appointment.countDocuments();
    const pendingAppointments = await Appointment.countDocuments({ status: 'Pending' });
    const confirmedAppointments = await Appointment.countDocuments({ status: 'Confirmed' });
    const completedAppointments = await Appointment.countDocuments({ status: 'Completed' });
    const cancelledAppointments = await Appointment.countDocuments({ status: 'Cancelled' });

    // Calculate revenue from completed appointments
    const completedAppts = await Appointment.find({ status: 'Completed' });
    const totalRevenue = completedAppts.reduce((sum, item) => sum + (item.fee || 0), 0);

    // Monthly appointment trend (for charts)
    const recentAppointments = await Appointment.find()
      .sort({ createdAt: -1 })
      .limit(6)
      .populate('patientId', 'name email profileImage')
      .populate('doctorId', 'name specialization');

    res.status(200).json({
      success: true,
      data: {
        totalPatients,
        totalDoctors,
        verifiedDoctors,
        pendingDoctors,
        totalAppointments,
        pendingAppointments,
        confirmedAppointments,
        completedAppointments,
        cancelledAppointments,
        totalRevenue,
        recentAppointments,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users (patients and doctors)
// @route   GET /api/admin/users
// @access  Private/Admin
exports.getAllUsers = async (req, res, next) => {
  try {
    const { role, search } = req.query;
    let query = {};
    if (role && role !== 'All') {
      query.role = role;
    }
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
        { phone: new RegExp(search, 'i') },
      ];
    }

    const users = await User.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all doctors for admin with full management data
// @route   GET /api/admin/doctors
// @access  Private/Admin
exports.getAllDoctorsAdmin = async (req, res, next) => {
  try {
    const doctors = await Doctor.find().populate('userId', 'email phone createdAt').sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: doctors.length,
      data: doctors,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify or change doctor status
// @route   PUT /api/admin/doctors/:id/verify
// @access  Private/Admin
exports.updateDoctorVerification = async (req, res, next) => {
  try {
    const { verificationStatus, isActive } = req.body;
    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      { verificationStatus, isActive },
      { new: true }
    );

    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    res.status(200).json({
      success: true,
      data: doctor,
      message: `Doctor verification updated to ${verificationStatus}`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all appointments (Admin)
// @route   GET /api/admin/appointments
// @access  Private/Admin
exports.getAllAppointmentsAdmin = async (req, res, next) => {
  try {
    const { status, doctorId, patientId, date, search } = req.query;
    let query = {};

    if (status && status !== 'All') query.status = status;
    if (doctorId) query.doctorId = doctorId;
    if (patientId) query.patientId = patientId;
    if (date) query.appointmentDate = date;

    const appointments = await Appointment.find(query)
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name specialization clinicAddress')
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

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.role === 'doctor') {
      await Doctor.findOneAndDelete({ userId: user._id });
    }

    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'User removed successfully',
    });
  } catch (error) {
    next(error);
  }
};
