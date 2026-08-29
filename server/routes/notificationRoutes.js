const express = require('express');
const router = express.Router();
const { getNotifications, markAsRead } = require('../controllers/notificationController');

router.patch('/:id/read', markAsRead);
router.get('/:patientId', getNotifications);

module.exports = router;
