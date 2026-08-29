const memoryStore = require('../data/memoryStore');

// @desc    Get all hospital departments with live queue wait times
// @route   GET /api/departments
// @access  Public
exports.getDepartments = async (req, res) => {
  try {
    const departments = memoryStore.data.departments;
    res.status(200).json({
      success: true,
      count: departments.length,
      data: departments
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get department queue status & doctor distribution
// @route   GET /api/departments/:id/queue
// @access  Public
exports.getDepartmentQueue = async (req, res) => {
  try {
    const dept = memoryStore.data.departments.find(d => d.id === req.params.id || d.departmentName.toLowerCase() === req.params.id.toLowerCase());
    if (!dept) {
      return res.status(404).json({ success: false, message: 'Department not found' });
    }

    const doctors = memoryStore.getDoctors({ department: dept.departmentName });

    res.status(200).json({
      success: true,
      departmentName: dept.departmentName,
      queueLevel: dept.queueLevel,
      waitingTime: `${dept.currentWait} min`,
      currentWait: dept.currentWait,
      patientCount: dept.patientCount,
      recommendedTime: dept.bestTimeToday,
      activeDoctors: doctors.length,
      doctors
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
