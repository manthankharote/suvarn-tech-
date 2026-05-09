const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Admin } = require('../models');
const { verifyToken } = require('../middleware/auth.middleware');

// Setup first-time admin
router.post('/setup', async (req, res) => {
  try {
    const adminCount = await Admin.countDocuments();
    if (adminCount > 0) {
      return res.status(400).json({ error: 'Admin already exists. Setup disabled.' });
    }

    const { username, password, shopName, shopAddress, shopPhone, gstNo } = req.body;
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newAdmin = new Admin({
      username,
      passwordHash,
      shopName,
      shopAddress,
      shopPhone,
      gstNo
    });

    await newAdmin.save();
    res.status(201).json({ message: 'Admin setup successful' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Check if setup is needed
router.get('/check-setup', async (req, res) => {
  try {
    const count = await Admin.countDocuments();
    res.json({ setup: count === 0 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const admin = await Admin.findOne({ username: username.toLowerCase() });
    if (!admin) return res.status(400).json({ error: 'Invalid username or password' });

    const validPass = await bcrypt.compare(password, admin.passwordHash);
    if (!validPass) return res.status(400).json({ error: 'Invalid username or password' });

    const token = jwt.sign({ _id: admin._id, username: admin.username }, process.env.JWT_SECRET, { expiresIn: '7d' });
    
    // exclude passwordHash
    const adminData = {
        _id: admin._id, username: admin.username, shopName: admin.shopName, shopAddress: admin.shopAddress, shopPhone: admin.shopPhone, gstNo: admin.gstNo, logoUrl: admin.logoUrl
    };

    res.json({ token, admin: adminData });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get current admin info
router.get('/me', verifyToken, async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin._id).select('-passwordHash');
    if (!admin) return res.status(404).json({ error: 'Admin not found' });
    res.json(admin);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update profile
router.put('/profile', verifyToken, async (req, res) => {
  try {
    const { shopName, shopAddress, shopPhone, gstNo, logoUrl } = req.body;
    const admin = await Admin.findByIdAndUpdate(req.admin._id, {
      shopName, shopAddress, shopPhone, gstNo, logoUrl
    }, { new: true }).select('-passwordHash');
    res.json(admin);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
