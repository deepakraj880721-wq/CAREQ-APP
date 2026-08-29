const memoryStore = require('../data/memoryStore');
const { scoreAndRecommendSlots } = require('../utils/queueCalculator');

// @desc    Create new appointment & generate digital queue token
// @route   POST /api/appointments
// @access  Public
exports.createAppointment = async (req, res) => {
  try {
    const { doctorId, appointmentDate, appointmentTime, patientId } = req.body;

    if (!doctorId) {
      return res.status(400).json({ success: false, message: 'Doctor ID is required' });
    }

    const result = memoryStore.createAppointment({
      doctorId,
      appointmentDate: appointmentDate || "28 August 2026",
      appointmentTime: appointmentTime || "02:30 PM",
      patientId: patientId || "PAT-8842"
    });

    res.status(201).json({
      success: true,
      message: 'Your appointment is confirmed.',
      appointment: result.appointment,
      queueToken: result.queueToken
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all appointments (optionally filter by patient)
// @route   GET /api/appointments
// @access  Public
exports.getAppointments = async (req, res) => {
  try {
    const patientId = req.query.patientId;
    const appointments = memoryStore.getAppointments(patientId);

    res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single appointment by ID
// @route   GET /api/appointments/:id
// @access  Public
exports.getAppointmentById = async (req, res) => {
  try {
    const appointment = memoryStore.getAppointmentById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }
    res.status(200).json({ success: true, data: appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update appointment details
// @route   PATCH /api/appointments/:id
// @access  Public
exports.updateAppointment = async (req, res) => {
  try {
    const appointment = memoryStore.updateAppointment(req.params.id, req.body);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }
    res.status(200).json({ success: true, data: appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Cancel appointment
// @route   DELETE /api/appointments/:id
// @access  Public
exports.deleteAppointment = async (req, res) => {
  try {
    const success = memoryStore.deleteAppointment(req.params.id);
    if (!success) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }
    res.status(200).json({ success: true, message: 'Appointment cancelled successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get smart available slots with queue predictions & recommendation
// @route   GET /api/appointments/available-slots/:doctorId
// @access  Public
exports.getAvailableSlots = async (req, res) => {
  try {
    const doctor = memoryStore.getDoctorById(req.params.doctorId) || memoryStore.data.doctors[0];
    const scoredSlots = scoreAndRecommendSlots(doctor.availableSlots || []);

    res.status(200).json({
      success: true,
      doctorId: doctor.id,
      doctorName: doctor.name,
      slots: scoredSlots
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Mark appointment as No-Show
// @route   PATCH /api/appointments/:id/no-show
// @access  Public
exports.markNoShow = async (req, res) => {
  try {
    const result = memoryStore.markNoShow(req.params.id);
    if (!result) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }
    res.status(200).json({
      success: true,
      status: "NO_SHOW",
      message: "Patient marked as NO-SHOW. Slot is ready for release.",
      appointment: result
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Release No-Show Slot for waiting list
// @route   PATCH /api/appointments/:id/release-slot
// @access  Public
exports.releaseSlot = async (req, res) => {
  try {
    const slot = memoryStore.releaseNoShowSlot(req.params.id);
    res.status(200).json({
      success: true,
      status: "RELEASED",
      message: "This appointment slot is now available for another waiting patient.",
      slot
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Assign released slot to next patient on waiting list
// @route   PATCH /api/appointments/:id/assign-next
// @access  Public
exports.assignNextPatient = async (req, res) => {
  try {
    const slot = memoryStore.assignNextPatient(req.params.id);
    res.status(200).json({
      success: true,
      status: "REASSIGNED",
      message: "Slot reassigned to next waiting-list patient successfully.",
      slot
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
