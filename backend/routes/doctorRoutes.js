const express = require('express');
const {
  getDoctors,
  getDoctorById,
  getMyDoctorProfile,
  updateDoctor,
  setAvailability,
  getSpecializations,
} = require('../controllers/doctorController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', getDoctors);
router.get('/specializations/list', getSpecializations);
router.get('/profile/me', protect, authorize('doctor'), getMyDoctorProfile);
router.get('/:id', getDoctorById);
router.put('/:id', protect, authorize('doctor', 'admin'), updateDoctor);
router.post('/:id/availability', protect, authorize('doctor', 'admin'), setAvailability);

module.exports = router;
