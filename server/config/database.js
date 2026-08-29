const { Sequelize } = require('sequelize');
const dotenv = require('dotenv');
dotenv.config();

// Create Sequelize instance
const sequelize = new Sequelize(
  process.env.DB_NAME || 'careq',
  process.env.DB_USER || 'root',
  process.env.DB_PASS || 'root1234',
  {
    host: process.env.DB_HOST || 'localhost',
    dialect: 'mysql',
    logging: false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

let isMySQLConnected = false;

const connectDB = async () => {
  try {
    console.log('⏳ Connecting to MySQL database...');
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    console.log(`✅ MySQL Connected successfully! Database: ${process.env.DB_NAME}`);
    isMySQLConnected = true;
    return true;
  } catch (error) {
    console.warn(`⚠️ MySQL unavailable (${error.message}). Using CareQ Memory Storage layer.`);
    isMySQLConnected = false;
    return false;
  }
};

const getDBStatus = () => isMySQLConnected;

module.exports = {
  sequelize,
  connectDB,
  getDBStatus
};
