const { getDatabase } = require('./config/database');
const bcrypt = require('bcrypt');
const User = require('./models/User');

async function seedTestUsers() {
  console.log('🌱 Seeding test users...');
  
  const testUsers = [
    {
      name: 'Admin User',
      email: 'admin@hostel.com',
      password: 'admin123',
      role: 'admin',
      phone: '1234567890',
      address: 'Admin Office'
    },
    {
      name: 'Warden User',
      email: 'warden@hostel.com',
      password: 'warden123',
      role: 'warden',
      phone: '0987654321',
      address: 'Warden Office'
    },
    {
      name: 'Test Student',
      email: 'student@hostel.com',
      password: 'student123',
      role: 'student',
      phone: '1122334455',
      address: 'Student Room A-101',
      enrollment_number: 'STU001',
      room_number: 1
    }
  ];

  try {
    for (const userData of testUsers) {
      const existingUser = await User.findByEmail(userData.email);
      if (existingUser) {
        console.log(`User already exists: ${userData.email}`);
        continue; // Skip to the next user if already exists
      }

      const hashedPassword = await bcrypt.hash(userData.password, 10);
      await User.create({
        ...userData,
        password: hashedPassword
      });
      console.log(`✅ Created user: ${userData.email} (${userData.role})`);
    }
    
    console.log('\n🎉 Test users seeded successfully!');
    console.log('\n📋 Test Credentials:');
    console.log('   - admin@hostel.com / admin123');
    console.log('   - warden@hostel.com / warden123');
    console.log('   - student@hostel.com / student123');
    
  } catch (error) {
    console.error('❌ Error seeding users:', error);
  }
}

// Run if called directly
if (require.main === module) {
  const { initializeDatabase } = require('./config/database');
  
  initializeDatabase()
    .then(() => seedTestUsers())
    .then(() => process.exit(0))
    .catch(err => {
      console.error(err);
      process.exit(1);
    });
}

module.exports = seedTestUsers;
