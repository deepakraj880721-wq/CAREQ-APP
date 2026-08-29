const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Appointment = sequelize.define('Appointment', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true,
    unique: true
  },
  patientId: {
    type: DataTypes.STRING,
    allowNull: false
  },
  doctorId: {
    type: DataTypes.STRING,
    allowNull: false
  },
  doctorName: {
    type: DataTypes.STRING
  },
  department: {
    type: DataTypes.STRING
  },
  departmentId: {
    type: DataTypes.STRING
  },
  hospital: {
    type: DataTypes.STRING,
    defaultValue: "CityCare Hospital"
  },
  room: {
    type: DataTypes.STRING
  },
  appointmentDate: {
    type: DataTypes.STRING,
    allowNull: false
  },
  appointmentTime: {
    type: DataTypes.STRING,
    allowNull: false
  },
  token: {
    type: DataTypes.STRING,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('WAITING', 'CHECKED_IN', 'NEXT', 'CALLED', 'IN_CONSULTATION', 'COMPLETED', 'CANCELLED', 'NO_SHOW'),
    defaultValue: 'WAITING'
  },
  estimatedWait: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  checkInStatus: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  isUpcoming: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  consultationFee: {
    type: DataTypes.STRING
  },
  summary: {
    type: DataTypes.STRING
  }
});

module.exports = Appointment;
