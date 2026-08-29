const memoryStore = require('../data/memoryStore');

// @desc    Get all notifications for patient
// @route   GET /api/notifications/:patientId
// @access  Public
exports.getNotifications = async (req, res) => {
  try {
    const notifications = memoryStore.getNotifications(req.params.patientId);
    const unreadCount = notifications.filter(n => !n.read).length;

    res.status(200).json({
      success: true,
      unreadCount,
      count: notifications.length,
      data: notifications
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Mark notification as read
// @route   PATCH /api/notifications/:id/read
// @access  Public
exports.markAsRead = async (req, res) => {
  try {
    const notif = memoryStore.markNotificationAsRead(req.params.id);
    if (!notif) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }
    res.status(200).json({
      success: true,
      message: 'Notification marked as read',
      data: notif
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
