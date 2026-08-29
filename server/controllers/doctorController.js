const memoryStore = require('../data/memoryStore');
const { calculateEstimatedWait } = require('../utils/queueCalculator');

// @desc    Get all doctors with search, filtering & availability query support
// @route   GET /api/doctors
// @access  Public
exports.getDoctors = async (req, res) => {
  try {
    const { search, department, availability, maxWait } = req.query;
    const doctors = memoryStore.getDoctors({ search, department, availability, maxWait });
    
    res.status(200).json({
      success: true,
      count: doctors.length,
      data: doctors
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single doctor by ID
// @route   GET /api/doctors/:id
// @access  Public
exports.getDoctorById = async (req, res) => {
  try {
    const doctor = memoryStore.getDoctorById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }
    res.status(200).json({ success: true, data: doctor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get doctor availability schedule
// @route   GET /api/doctors/:id/availability
// @access  Public
exports.getDoctorAvailability = async (req, res) => {
  try {
    const doctor = memoryStore.getDoctorById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }
    res.status(200).json({
      success: true,
      doctorId: doctor.id,
      doctorName: doctor.name,
      availableSlots: doctor.availableSlots || [],
      availability: doctor.availability || {}
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get doctor current live queue
// @route   GET /api/doctors/:id/queue
// @access  Public
exports.getDoctorQueue = async (req, res) => {
  try {
    const doctor = memoryStore.getDoctorById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }
    res.status(200).json({
      success: true,
      doctorId: doctor.id,
      doctorName: doctor.name,
      currentServing: doctor.servingToken,
      queueCount: doctor.queueCount,
      estimatedWait: doctor.estimatedWait,
      queueList: doctor.queueList || []
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Smart doctor recommendation based on lowest waiting time
// @route   GET /api/doctors/recommended
// @access  Public
exports.getRecommendedDoctors = async (req, res) => {
  try {
    const recommendation = memoryStore.getRecommendedDoctors();
    res.status(200).json({
      success: true,
      ...recommendation
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Doctor Dashboard metrics & queue console
// @route   GET /api/doctors/:id/dashboard
// @access  Public
exports.getDoctorDashboard = async (req, res) => {
  try {
    const doctor = memoryStore.getDoctorById(req.params.id) || memoryStore.data.doctors[0];
    const nextPatients = (doctor.queueList || []).slice(0, 5);

    res.status(200).json({
      success: true,
      doctorId: doctor.id,
      doctorName: doctor.name,
      specialization: doctor.specialization,
      room: doctor.consultationRoom || doctor.room,
      currentPatient: {
        token: doctor.servingToken,
        name: "Rahul Sharma",
        age: 34,
        gender: "Male",
        vitals: {
          bp: "120/80 mmHg",
          pulse: "72 bpm",
          spo2: "99%",
          temp: "98.4°F"
        },
        diagnostics: "ECG complete. Normal sinus rhythm."
      },
      nextPatients,
      queueCount: doctor.queueCount,
      estimatedWorkload: `${doctor.queueCount * 15} minutes`
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Doctor calls next patient
// @route   PATCH /api/doctors/:id/call-next
// @access  Public
exports.callNextPatient = async (req, res) => {
  try {
    const result = memoryStore.advanceQueue(req.params.id);
    if (!result) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    res.status(200).json({
      success: true,
      message: `Token #${result.currentServing} called for consultation`,
      data: result
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Doctor starts consultation session
// @route   PATCH /api/doctors/:id/start-consultation
// @access  Public
exports.startConsultation = async (req, res) => {
  try {
    const doctor = memoryStore.getDoctorById(req.params.id) || memoryStore.data.doctors[0];
    memoryStore.updateJourneyStage('step-doc', 'CURRENT');

    res.status(200).json({
      success: true,
      message: `Consultation started for token #${doctor.servingToken}`,
      doctor: doctor.name,
      currentServing: doctor.servingToken
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Doctor completes consultation session & advances queue
// @route   PATCH /api/doctors/:id/complete-consultation
// @access  Public
exports.completeConsultation = async (req, res) => {
  try {
    const result = memoryStore.advanceQueue(req.params.id);
    memoryStore.updateJourneyStage('step-doc', 'COMPLETED');
    memoryStore.updateJourneyStage('step-pharma', 'CURRENT');

    res.status(200).json({
      success: true,
      message: 'Consultation completed. Next patient queued and prescription dispatched to pharmacy.',
      data: result
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
