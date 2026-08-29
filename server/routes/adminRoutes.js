const express = require('express');
const router = express.Router();
const {
  getAdminDashboard,
  getPatientAnalytics,
  getDepartmentAnalytics,
  getDoctorAnalytics,
  getQueueEfficiencyAnalytics,
  getBottlenecks,
  optimizeQueue
} = require('../controllers/adminController');

router.get('/dashboard', getAdminDashboard);
router.get('/analytics/patients', getPatientAnalytics);
router.get('/analytics/departments', getDepartmentAnalytics);
router.get('/analytics/doctors', getDoctorAnalytics);
router.get('/analytics/queue-efficiency', getQueueEfficiencyAnalytics);
router.get('/bottlenecks', getBottlenecks);
router.post('/optimize-queue/:departmentId', optimizeQueue);

module.exports = router;
