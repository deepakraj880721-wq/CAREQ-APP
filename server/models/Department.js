const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Department = sequelize.define('Department', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true,
    unique: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  departmentName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  icon: {
    type: DataTypes.STRING,
    defaultValue: "stethoscope"
  },
  floor: {
    type: DataTypes.STRING
  },
  currentWait: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  waitingTime: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  activeDoctors: {
    type: DataTypes.INTEGER,
    defaultValue: 1
  },
  servingCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  waitingCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  patientCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  status: {
    type: DataTypes.ENUM('low', 'moderate', 'high'),
    defaultValue: 'low'
  },
  queueLevel: {
    type: DataTypes.ENUM('LOW', 'MEDIUM', 'HIGH'),
    defaultValue: 'LOW'
  },
  bestTimeToday: {
    type: DataTypes.STRING
  },
  recommendedTime: {
    type: DataTypes.STRING
  },
  avgConsultationTime: {
    type: DataTypes.INTEGER,
    defaultValue: 12
  },
  description: {
    type: DataTypes.STRING
  }
});

module.exports = Department;
