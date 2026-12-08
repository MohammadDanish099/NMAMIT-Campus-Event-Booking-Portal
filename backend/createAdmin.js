
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    const name = process.env.ADMIN_NAME || 'NMAMIT Administrator';
    const department = 'Administration';

    if (!email || !email.endsWith('@nmamit.in') || !password) {
      throw new Error(
        'Set ADMIN_EMAIL to an @nmamit.in address and ADMIN_PASSWORD in .env'
      );
    }

    const existingAdmin = await User.findOne({ email });

    if (existingAdmin) {
      existingAdmin.role = 'admin';
      existingAdmin.name = name;
      existingAdmin.department = department;

      // Change the password only when explicitly requested.
      if (process.env.RESET_ADMIN_PASSWORD === 'true') {
        existingAdmin.password = password;
      }

      await existingAdmin.save();
      console.log('Admin account updated:', email);
    } else {
      await User.create({
        name,
        email,
        password,
        role: 'admin',
        department
      });

      console.log('Admin account created:', email);
    }
  } catch (error) {
    console.error('Admin setup failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

createAdmin();
