const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const importAdmin = async () => {
  try {
    const adminExists = await User.findOne({ email: 'admin@sevadwar.com' });
    if (adminExists) {
      console.log('Admin already exists');
      process.exit();
    }

    const admin = new User({
      name: 'Admin SevaDwar',
      email: 'admin@sevadwar.com', // change this if needed
      phone: '9999999999',
      password: 'admin_secret_password', // change this if needed
      role: 'ADMIN',
      address: 'Admin HQ',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400001'
    });

    await admin.save();
    console.log('Admin user created successfully.');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

if (process.argv[2] === '-i') {
  importAdmin();
} else {
  console.log('Please pass -i argument to import admin');
  process.exit();
}
