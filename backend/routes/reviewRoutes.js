const express = require('express');
const { createReview, getDoctorReviews } = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, authorize('patient'), createReview);
router.get('/:id/reviews', getDoctorReviews);

module.exports = router;
