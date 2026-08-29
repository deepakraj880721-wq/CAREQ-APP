const express = require('express');
const router = express.Router();
const {
  createAppointment,
  getAppointments,
  getAppointmentById,
  updateAppointment,
  deleteAppointment,
  getAvailableSlots,
  markNoShow,
  releaseSlot,
  assignNextPatient
} = require('../controllers/appointmentController');

router.get('/available-slots/:doctorId', getAvailableSlots);
router.patch('/:id/no-show', markNoShow);
router.patch('/:id/release-slot', releaseSlot);
router.patch('/:id/assign-next', assignNextPatient);

router.route('/')
  .get(getAppointments)
  .post(createAppointment);

router.route('/:id')
  .get(getAppointmentById)
  .patch(updateAppointment)
  .delete(deleteAppointment);

module.exports = router;
