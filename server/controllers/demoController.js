const memoryStore = require('../data/memoryStore');

// @desc    Reset demo data to initial clean state
// @route   POST /api/demo/reset
// @access  Public
exports.resetDemo = async (req, res) => {
  try {
    memoryStore.reset();
    res.status(200).json({
      success: true,
      message: 'CareQ Demo state reset successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Start simulated live queue loop
// @route   POST /api/demo/start
// @access  Public
exports.startDemo = async (req, res) => {
  try {
    const result = memoryStore.advanceQueue('DOC-01');
    res.status(200).json({
      success: true,
      message: 'Live simulation loop initiated',
      data: result
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Advance demo queue forward one step
// @route   POST /api/demo/next
// @access  Public
exports.stepNextDemo = async (req, res) => {
  try {
    const result = memoryStore.advanceQueue('DOC-01');
    res.status(200).json({
      success: true,
      message: `Simulated advance to token #${result.currentServing}`,
      data: result
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get complete current demo state snapshot
// @route   GET /api/demo/status
// @access  Public
exports.getDemoStatus = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      patient: memoryStore.data.patient,
      doctor: memoryStore.data.doctors[0],
      departments: memoryStore.data.departments,
      journey: memoryStore.data.patientJourney,
      notifications: memoryStore.data.notifications,
      bottleneck: memoryStore.data.bottleneck,
      hospital: memoryStore.data.hospitalInfo
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
