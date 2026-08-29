const express = require('express');
const router = express.Router();
const { getJourney, updateJourneyStage } = require('../controllers/journeyController');

router.get('/:appointmentId', getJourney);
router.patch('/:appointmentId/stage', updateJourneyStage);

module.exports = router;
