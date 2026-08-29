const { sequelize } = require('./config/database');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Department = require('./models/Department');
const seedData = require('./data/seedData');
const bcrypt = require('bcryptjs');

async function seedDatabase() {
  try {
    console.log('⏳ Connecting to MySQL database...');
    await sequelize.authenticate();
    console.log('✅ Connected. Syncing models...');
    await sequelize.sync({ force: true }); // Drop and recreate tables

    console.log('🌱 Seeding users...');
    for (const u of seedData.users) {
      await User.create({
        id: u.id,
        name: u.name,
        email: u.email,
        password: u.password,
        role: u.role,
        patientId: u.patientId,
        doctorId: u.doctorId
      });
    }

    console.log('🌱 Seeding departments...');
    for (const d of seedData.departments) {
      await Department.create(d);
    }

    console.log('🌱 Seeding doctors...');
    for (const d of seedData.doctors) {
      await Doctor.create(d);
    }

    console.log('🎉 Database seeding complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
