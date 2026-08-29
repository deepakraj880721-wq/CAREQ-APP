const memoryStore = require('../data/memoryStore');

// @desc    Get complete 5-stage patient journey
// @route   GET /api/journey/:appointmentId
// @access  Public
exports.getJourney = async (req, res) => {
  try {
    const journey = memoryStore.getJourney(req.params.appointmentId);
    res.status(200).json({
      success: true,
      data: journey
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update stage status in patient journey
// @route   PATCH /api/journey/:appointmentId/stage
// @access  Public
exports.updateJourneyStage = async (req, res) => {
  try {
    const { stageId, status } = req.body;
    const stage = memoryStore.updateJourneyStage(stageId, status);

    if (!stage) {
      return res.status(404).json({ success: false, message: 'Stage not found' });
    }

    res.status(200).json({
      success: true,
      message: `Stage ${stage.name} updated to ${status}`,
      stage
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
