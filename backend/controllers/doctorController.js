const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Availability = require('../models/Availability');

// @desc    Get all doctors with filtering, search & pagination
// @route   GET /api/doctors
// @access  Public
exports.getDoctors = async (req, res, next) => {
  try {
    const { specialization, search, page = 1, limit = 20, sort } = req.query;
    let query = { isActive: true, verificationStatus: 'verified' };

    if (specialization && specialization !== 'All') {
      query.specialization = new RegExp(specialization, 'i');
    }

    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { specialization: new RegExp(search, 'i') },
        { qualification: new RegExp(search, 'i') },
      ];
    }

    let sortOption = { averageRating: -1, experience: -1 };
    if (sort === 'fee_low') sortOption = { consultationFee: 1 };
    if (sort === 'fee_high') sortOption = { consultationFee: -1 };
    if (sort === 'experience') sortOption = { experience: -1 };

    const total = await Doctor.countDocuments(query);
    const doctors = await Doctor.find(query)
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      count: doctors.length,
      total,
      data: doctors,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single doctor by ID
// @route   GET /api/doctors/:id
// @access  Public
exports.getDoctorById = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    res.status(200).json({
      success: true,
      data: doctor,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current doctor profile (for logged in doctor)
// @route   GET /api/doctors/profile/me
// @access  Private/Doctor
exports.getMyDoctorProfile = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user.id });
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found' });
    }

    res.status(200).json({
      success: true,
      data: doctor,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update doctor profile
// @route   PUT /api/doctors/:id
// @access  Private/Doctor or Admin
exports.updateDoctor = async (req, res, next) => {
  try {
    let doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    // Check ownership or admin
    if (req.user.role !== 'admin' && doctor.userId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this profile' });
    }

    doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: doctor,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Set or update doctor daily availability/overrides
// @route   POST /api/doctors/:id/availability
// @access  Private/Doctor
exports.setAvailability = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    if (doctor.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const { date, isAvailable, startTime, endTime, blockedSlots } = req.body;

    const availability = await Availability.findOneAndUpdate(
      { doctorId: doctor._id, date },
      { isAvailable, startTime, endTime, blockedSlots },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({
      success: true,
      data: availability,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get specializations list
// @route   GET /api/doctors/specializations/list
// @access  Public
exports.getSpecializations = async (req, res, next) => {
  try {
    const specializations = await Doctor.distinct('specialization', { isActive: true });
    res.status(200).json({
      success: true,
      data: specializations,
    });
  } catch (error) {
    next(error);
  }
};
