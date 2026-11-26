const Review = require('../models/Review');
const Doctor = require('../models/Doctor');

// @desc    Create review for doctor
// @route   POST /api/reviews
// @access  Private/Patient
exports.createReview = async (req, res, next) => {
  try {
    const { doctorId, appointmentId, rating, comment } = req.body;

    if (!doctorId || !rating || !comment) {
      return res.status(400).json({ success: false, message: 'Please provide doctorId, rating, and comment' });
    }

    const review = await Review.create({
      patientId: req.user.id,
      doctorId,
      appointmentId,
      rating,
      comment,
    });

    // Recalculate average rating for doctor
    const reviews = await Review.find({ doctorId });
    const avgRating = reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length;

    await Doctor.findByIdAndUpdate(doctorId, {
      averageRating: parseFloat(avgRating.toFixed(1)),
      totalReviews: reviews.length,
    });

    res.status(201).json({
      success: true,
      data: review,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reviews for a doctor
// @route   GET /api/doctors/:id/reviews
// @access  Public
exports.getDoctorReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ doctorId: req.params.id })
      .populate('patientId', 'name profileImage')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
};
