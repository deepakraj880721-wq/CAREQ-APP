const express = require('express');
const router = express.Router();
const { getPatientProfile, updatePatientProfile } = require('../controllers/patientController');

router.route('/profile')
  .get(getPatientProfile)
  .patch(updatePatientProfile);

module.exports = router;
