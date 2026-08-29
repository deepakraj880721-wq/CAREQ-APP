const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const PatientJourney = sequelize.define('PatientJourney', {
  appointmentId: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    primaryKey: true
  },
  patientId: {
    type: DataTypes.STRING,
    allowNull: false
  },
  stages: {
    type: DataTypes.JSON, // For array of stage objects
    defaultValue: []
  },
  totalEstimatedHospitalTime: {
    type: DataTypes.INTEGER,
    defaultValue: 58
  }
});

module.exports = PatientJourney;
