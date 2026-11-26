const express = require('express');
const {
  getAdminStats,
  getAllUsers,
  getAllDoctorsAdmin,
  updateDoctorVerification,
  getAllAppointmentsAdmin,
  deleteUser,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.get('/dashboard', getAdminStats);
router.get('/users', getAllUsers);
router.get('/doctors', getAllDoctorsAdmin);
router.put('/doctors/:id/verify', updateDoctorVerification);
router.get('/appointments', getAllAppointmentsAdmin);
router.delete('/users/:id', deleteUser);

module.exports = router;
