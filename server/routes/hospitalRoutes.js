const express = require('express');
const router = express.Router();
const { getEmergencyInfo } = require('../controllers/hospitalController');

router.get('/emergency', getEmergencyInfo);

module.exports = router;
