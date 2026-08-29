const memoryStore = require('../data/memoryStore');

// @desc    Get live queue status for a token
// @route   GET /api/queue/:token
// @access  Public
exports.getQueueByToken = async (req, res) => {
  try {
    const queueData = memoryStore.getQueueByToken(req.params.token);
    res.status(200).json({
      success: true,
      data: queueData,
      token: queueData.token,
      currentServing: queueData.currentServing,
      patientsAhead: queueData.patientsAhead,
      estimatedWait: queueData.estimatedWait,
      status: queueData.status,
      message: queueData.message
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Call next patient in queue (e.g. Q-018 -> Q-019, patientsAhead: 6 -> 5)
// @route   PATCH /api/queue/next
// @access  Public
exports.callNext = async (req, res) => {
  try {
    const doctorId = req.body.doctorId || 'DOC-01';
    const result = memoryStore.advanceQueue(doctorId);

    res.status(200).json({
      success: true,
      message: `Queue advanced. Now serving token #${result.currentServing}.`,
      data: result
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Simulate next step across live hospital queue system
// @route   POST /api/queue/simulate
// @access  Public
exports.simulateQueue = async (req, res) => {
  try {
    const doctorId = req.body.doctorId || 'DOC-01';
    const result = memoryStore.advanceQueue(doctorId);

    res.status(200).json({
      success: true,
      message: "Simulation step executed successfully",
      stepData: {
        servingToken: result.currentServing,
        patientsAhead: result.patientsAhead,
        estimatedWait: result.estimatedWait,
        patientStatus: result.patient.status,
        departmentWait: memoryStore.data.departments[1].currentWait,
        totalPatientsToday: memoryStore.data.hospitalInfo.totalPatientsToday
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Patient check-in at hospital kiosk
// @route   PATCH /api/queue/:token/check-in
// @access  Public
exports.checkIn = async (req, res) => {
  try {
    const result = memoryStore.checkIn(req.params.token);
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get smart arrival advisory and travel countdown
// @route   GET /api/queue/:token/smart-arrival
// @access  Public
exports.getSmartArrival = async (req, res) => {
  try {
    const arrivalData = memoryStore.getSmartArrival(req.params.token);
    res.status(200).json({
      success: true,
      ...arrivalData
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
