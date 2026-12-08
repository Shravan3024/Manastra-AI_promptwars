require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

async function createStudent() {
  await mongoose.connect(process.env.MONGODB_URI);
  const email = 'teststudent@manastra.com';
  const existing = await User.findOne({ email });
  if (!existing) {
    await User.create({
      name: 'Test Student',
      email: email,
      password: 'password123',
      role: 'student',
      profileCompleted: true,
      enrolledPaths: [],
      xp: 0,
      streak: { count: 0, lastActive: null },
      badges: []
    });
    console.log('Student created: ' + email);
  } else {
    console.log('Student already exists');
  }
  process.exit(0);
}
createStudent();
