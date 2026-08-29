const memoryStore = require('../data/memoryStore');

// @desc    Get Admin Dashboard summary KPI metrics
// @route   GET /api/admin/dashboard
// @access  Public
exports.getAdminDashboard = async (req, res) => {
  try {
    const summary = memoryStore.getAdminDashboard();
    res.status(200).json({
      success: true,
      data: summary,
      totalPatientsToday: summary.totalPatientsToday,
      averageWaitingTime: summary.averageWaitingTime,
      queueEfficiency: summary.queueEfficiency,
      noShowRate: summary.noShowRate,
      peakHour: summary.peakHour
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Patients per hour analytics for Chart.js
// @route   GET /api/admin/analytics/patients
// @access  Public
exports.getPatientAnalytics = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      title: "Patients per Hour",
      chartType: "line",
      data: memoryStore.data.analytics.hourlyPatients
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Department waiting times analytics for Chart.js
// @route   GET /api/admin/analytics/departments
// @access  Public
exports.getDepartmentAnalytics = async (req, res) => {
  try {
    // Sync with live department waits
    const labels = memoryStore.data.departments.map(d => d.name);
    const waitTimes = memoryStore.data.departments.map(d => d.currentWait);

    res.status(200).json({
      success: true,
      title: "Department Waiting Time",
      chartType: "bar",
      data: {
        labels,
        waitTimes
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Doctor workload analytics for Chart.js
// @route   GET /api/admin/analytics/doctors
// @access  Public
exports.getDoctorAnalytics = async (req, res) => {
  try {
    const labels = memoryStore.data.doctors.map(d => d.name.split(' ')[1] || d.name);
    const patientsHandled = memoryStore.data.doctors.map(d => d.queueCount + 10);

    res.status(200).json({
      success: true,
      title: "Doctor Workload",
      chartType: "bar",
      data: {
        labels,
        patientsHandled
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Queue efficiency & SLA breakdown for Chart.js
// @route   GET /api/admin/analytics/queue-efficiency
// @access  Public
exports.getQueueEfficiencyAnalytics = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      title: "Queue Efficiency",
      chartType: "doughnut",
      data: memoryStore.data.analytics.queueEfficiency
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get active Bottleneck detection alerts
// @route   GET /api/admin/bottlenecks
// @access  Public
exports.getBottlenecks = async (req, res) => {
  try {
    const bottleneck = memoryStore.getBottlenecks();
    res.status(200).json({
      success: true,
      data: bottleneck,
      isDetected: bottleneck.isDetected,
      department: bottleneck.department,
      currentWait: bottleneck.currentWait,
      reason: bottleneck.reason,
      suggestedAction: bottleneck.suggestedAction,
      isOptimized: bottleneck.isOptimized
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Optimize Queue via AI load rebalancer
// @route   POST /api/admin/optimize-queue/:departmentId
// @access  Public
exports.optimizeQueue = async (req, res) => {
  try {
    const result = memoryStore.optimizeQueue(req.params.departmentId);
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
