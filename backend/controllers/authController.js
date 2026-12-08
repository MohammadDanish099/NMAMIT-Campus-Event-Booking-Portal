
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// REGISTER: Student or Faculty
exports.register = async (req, res) => {
  try {
    const { name, email, password, department, role } = req.body;

    // Validate required fields
    if (!name || !email || !password || !department) {
      return res.status(400).json({
        message:
          'Name, email, password and department are required'
      });
    }

    // Validate input types
    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      typeof department !== 'string'
    ) {
      return res.status(400).json({
        message: 'Invalid registration data'
      });
    }

    // Default to student only if role is not provided
    const requestedRole =
      typeof role === 'string' ? role.trim().toLowerCase() : 'student';

    // Public registration must never create an admin
    if (!['student', 'faculty'].includes(requestedRole)) {
      return res.status(400).json({
        message: 'Role must be student or faculty'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail.endsWith('@nmamit.in')) {
      return res.status(400).json({
        message: 'Only @nmamit.in emails are allowed'
      });
    }

    if (
      !name.trim() ||
      !department.trim() ||
      password.length < 6
    ) {
      return res.status(400).json({
        message:
          'Name and department are required, and password must be at least 6 characters'
      });
    }

    // Check for an existing account
    const userExists = await User.findOne({
      email: normalizedEmail
    });

    if (userExists) {
      return res.status(409).json({
        message: 'An account with this email already exists'
      });
    }

    // Save the selected role in MongoDB
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: requestedRole,
      department: department.trim()
    });

    return res.status(201).json({
      message: 'Registration successful',
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      token: generateToken(user._id)
    });

  } catch (err) {
    console.error('Registration error:', err.message);

    if (err.code === 11000) {
      return res.status(409).json({
        message: 'An account with this email already exists'
      });
    }

    return res.status(500).json({
      message: 'Registration failed'
    });
  }
};


// LOGIN: Student or Faculty
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required'
      });
    }

    if (
      typeof email !== 'string' ||
      typeof password !== 'string'
    ) {
      return res.status(400).json({
        message: 'Invalid login data'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail.endsWith('@nmamit.in')) {
      return res.status(401).json({
        message: 'Use your @nmamit.in email address'
      });
    }

    const user = await User.findOne({
      email: normalizedEmail
    });

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    // Return the role actually stored in MongoDB
    return res.status(200).json({
      message: 'Login successful',
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      token: generateToken(user._id)
    });

  } catch (err) {
    console.error('Login error:', err.message);

    return res.status(500).json({
      message: 'Login failed'
    });
  }
};


// ADMIN LOGIN: Existing admin accounts only
exports.adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Admin email and password are required'
      });
    }

    if (
      typeof email !== 'string' ||
      typeof password !== 'string'
    ) {
      return res.status(400).json({
        message: 'Invalid admin login data'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail.endsWith('@nmamit.in')) {
      return res.status(401).json({
        message: 'Use your @nmamit.in admin email address'
      });
    }

    const user = await User.findOne({
      email: normalizedEmail
    });

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        message: 'Invalid admin credentials'
      });
    }

    // Never trust a role supplied by the frontend
    if (user.role !== 'admin') {
      return res.status(403).json({
        message: 'Access denied. Admin privileges are required.'
      });
    }

    return res.status(200).json({
      message: 'Admin login successful',
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      token: generateToken(user._id)
    });

  } catch (err) {
    console.error('Admin login error:', err.message);

    return res.status(500).json({
      message: 'Admin login failed'
    });
  }
};
