const memoryStore = require('../data/memoryStore');

// @desc    Get hospital emergency SOS information & triage contact
// @route   GET /api/hospital/emergency
// @access  Public
exports.getEmergencyInfo = async (req, res) => {
  try {
    const hospital = memoryStore.data.hospitalInfo;
    res.status(200).json({
      success: true,
      emergencyDepartment: "Emergency & Trauma Triage Wing",
      hospitalEmergencyContact: hospital.emergencyContact,
      emergencyRoomLocation: hospital.emergencyLocation,
      tollFreeNumber: "108 / +91 (080) 4567-9911",
      corridorAccess: "Gate 1 - Green Line Rapid Access",
      note: "For non-diagnostic emergency triage routing only."
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
