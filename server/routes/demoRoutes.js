const express = require('express');
const router = express.Router();
const { resetDemo, startDemo, stepNextDemo, getDemoStatus } = require('../controllers/demoController');

router.post('/reset', resetDemo);
router.post('/start', startDemo);
router.post('/next', stepNextDemo);
router.get('/status', getDemoStatus);

module.exports = router;
