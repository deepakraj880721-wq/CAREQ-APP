const memoryStore = require('../data/memoryStore');

// @desc    Get logged in patient profile
// @route   GET /api/patients/profile
// @access  Public
exports.getPatientProfile = async (req, res) => {
  try {
    const patient = memoryStore.data.patient;
    res.status(200).json({
      success: true,
      data: patient
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update patient profile
// @route   PATCH /api/patients/profile
// @access  Public
exports.updatePatientProfile = async (req, res) => {
  try {
    Object.assign(memoryStore.data.patient, req.body);
    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: memoryStore.data.patient
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
