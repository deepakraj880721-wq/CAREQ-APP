const express = require('express');
const router = express.Router();
const { getMedicines, createMedicine, updateMedicine } = require('../controllers/medicineController');

router.post('/', createMedicine);
router.patch('/:id', updateMedicine);
router.get('/:patientId', getMedicines);

module.exports = router;
