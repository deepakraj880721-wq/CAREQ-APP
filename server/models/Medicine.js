const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Medicine = sequelize.define('Medicine', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true,
    unique: true
  },
  patientId: {
    type: DataTypes.STRING,
    allowNull: false
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  dosage: {
    type: DataTypes.STRING,
    defaultValue: "10mg"
  },
  timing: {
    type: DataTypes.STRING,
    allowNull: false
  },
  timeStr: {
    type: DataTypes.STRING,
    defaultValue: "08:30 AM"
  },
  foodInstruction: {
    type: DataTypes.STRING,
    defaultValue: "After Food"
  },
  reminderTime: {
    type: DataTypes.STRING,
    defaultValue: "08:30 AM"
  },
  type: {
    type: DataTypes.STRING
  },
  duration: {
    type: DataTypes.STRING,
    defaultValue: "30 Days"
  },
  isReminderActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  notes: {
    type: DataTypes.STRING
  }
});

module.exports = Medicine;
