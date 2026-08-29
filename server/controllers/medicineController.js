const memoryStore = require('../data/memoryStore');

// @desc    Get medicine routine & prescriptions for patient
// @route   GET /api/medicines/:patientId
// @access  Public
exports.getMedicines = async (req, res) => {
  try {
    const medicines = memoryStore.getMedicines(req.params.patientId);
    
    // Group into time-of-day buckets for frontend rendering
    const morning = medicines.filter(m => m.timing.toLowerCase().includes('morning'));
    const afternoon = medicines.filter(m => m.timing.toLowerCase().includes('afternoon'));
    const night = medicines.filter(m => m.timing.toLowerCase().includes('night'));

    res.status(200).json({
      success: true,
      count: medicines.length,
      data: medicines,
      routine: {
        morning,
        afternoon,
        night
      },
      pharmacyToken: "PH-09",
      disclaimer: "Prescription instructions must only be recorded by licensed medical practitioners."
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new medicine instruction
// @route   POST /api/medicines
// @access  Public
exports.createMedicine = async (req, res) => {
  try {
    const { name, dosage, timing, foodInstruction, reminderTime, patientId, notes } = req.body;

    if (!name || !timing) {
      return res.status(400).json({ success: false, message: 'Medicine name and timing are required' });
    }

    const newMed = memoryStore.createMedicine({
      name,
      dosage,
      timing,
      foodInstruction,
      reminderTime,
      patientId,
      notes
    });

    res.status(201).json({
      success: true,
      message: 'Prescription recorded successfully',
      data: newMed
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update medicine reminder or details
// @route   PATCH /api/medicines/:id
// @access  Public
exports.updateMedicine = async (req, res) => {
  try {
    const updated = memoryStore.updateMedicine(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Medicine not found' });
    }
    res.status(200).json({
      success: true,
      message: 'Medicine updated successfully',
      data: updated
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
