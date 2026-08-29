const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Doctor = sequelize.define('Doctor', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true,
    unique: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  specialization: {
    type: DataTypes.STRING,
    allowNull: false
  },
  department: {
    type: DataTypes.STRING,
    allowNull: false
  },
  departmentId: {
    type: DataTypes.STRING,
    allowNull: false
  },
  qualifications: {
    type: DataTypes.STRING
  },
  experience: {
    type: DataTypes.STRING,
    defaultValue: "10 years experience"
  },
  rating: {
    type: DataTypes.FLOAT,
    defaultValue: 4.8
  },
  reviewsCount: {
    type: DataTypes.INTEGER,
    defaultValue: 100
  },
  hospital: {
    type: DataTypes.STRING,
    defaultValue: "CityCare Hospital"
  },
  consultationRoom: {
    type: DataTypes.STRING,
    defaultValue: "Consultation Room 1"
  },
  room: {
    type: DataTypes.STRING,
    defaultValue: "Consultation Room 1"
  },
  consultationFee: {
    type: DataTypes.STRING,
    defaultValue: "₹800 ($50)"
  },
  availableDays: {
    type: DataTypes.STRING,
    defaultValue: "Mon to Sat"
  },
  avatar: {
    type: DataTypes.STRING
  },
  servingToken: {
    type: DataTypes.STRING,
    defaultValue: "Q-001"
  },
  currentServing: {
    type: DataTypes.STRING,
    defaultValue: "Q-001"
  },
  queueCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  currentQueue: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  estimatedWait: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: "Available"
  },
  queueList: {
    type: DataTypes.JSON, // For storing array of strings
    defaultValue: []
  },
  availableSlots: {
    type: DataTypes.JSON, // For storing array of objects
    defaultValue: []
  },
  availability: {
    type: DataTypes.JSON, // For storing object with today/tomorrow arrays
    defaultValue: {
      today: [],
      tomorrow: []
    }
  }
});

module.exports = Doctor;
