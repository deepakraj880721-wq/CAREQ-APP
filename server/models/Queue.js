const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Queue = sequelize.define('Queue', {
  token: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    primaryKey: true
  },
  doctorId: {
    type: DataTypes.STRING,
    allowNull: false
  },
  currentServing: {
    type: DataTypes.STRING
  },
  patientsAhead: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  estimatedWait: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  status: {
    type: DataTypes.ENUM('WAITING', 'CHECKED_IN', 'NEXT', 'CALLED', 'IN_CONSULTATION', 'COMPLETED', 'CANCELLED', 'NO_SHOW'),
    defaultValue: 'WAITING'
  }
});

module.exports = Queue;
