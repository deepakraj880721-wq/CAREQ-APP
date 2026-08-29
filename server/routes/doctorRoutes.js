const express = require('express');
const router = express.Router();
const {
  getDoctors,
  getDoctorById,
  getDoctorAvailability,
  getDoctorQueue,
  getRecommendedDoctors,
  getDoctorDashboard,
  callNextPatient,
  startConsultation,
  completeConsultation
} = require('../controllers/doctorController');

router.get('/recommended', getRecommendedDoctors);
router.get('/', getDoctors);
router.get('/:id', getDoctorById);
router.get('/:id/availability', getDoctorAvailability);
router.get('/:id/queue', getDoctorQueue);
router.get('/:id/dashboard', getDoctorDashboard);
router.patch('/:id/call-next', callNextPatient);
router.patch('/:id/start-consultation', startConsultation);
router.patch('/:id/complete-consultation', completeConsultation);

module.exports = router;
