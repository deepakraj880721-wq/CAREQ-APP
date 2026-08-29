const express = require('express');
const router = express.Router();
const {
  getQueueByToken,
  callNext,
  simulateQueue,
  checkIn,
  getSmartArrival
} = require('../controllers/queueController');

router.patch('/next', callNext);
router.post('/simulate', simulateQueue);
router.get('/:token/smart-arrival', getSmartArrival);
router.patch('/:token/check-in', checkIn);
router.get('/:token', getQueueByToken);

module.exports = router;
