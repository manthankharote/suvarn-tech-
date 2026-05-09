const express = require('express');
const router = express.Router();
const { Customer, GoldLoan, Udhar, Bill } = require('../models');

// Create Customer
router.post('/', async (req, res) => {
  try {
    const { name, mobileNo, address } = req.body;
    
    let customer = await Customer.findOne({ mobileNo });
    if (customer) return res.status(400).json({ error: 'Customer with this mobile number already exists' });

    customer = new Customer({
      name, mobileNo, address, createdBy: req.admin._id
    });
    await customer.save();
    res.status(201).json(customer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// List Customers
router.get('/', async (req, res) => {
  try {
    const { search } = req.query;
    let query = {};
    if (search) {
      query = {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { mobileNo: { $regex: search, $options: 'i' } }
        ]
      };
    }
    const customers = await Customer.find(query).sort({ createdAt: -1 });
    res.json(customers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get by mobile (for auto-fill)
router.get('/by-mobile/:mobile', async (req, res) => {
  try {
    const customer = await Customer.findOne({ mobileNo: req.params.mobile });
    if (!customer) return res.status(404).json({ message: 'Not found' });
    res.json(customer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single customer
router.get('/:id', async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ error: 'Customer not found' });
    res.json(customer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update customer
router.put('/:id', async (req, res) => {
  try {
    const { name, mobileNo, address } = req.body;
    const customer = await Customer.findByIdAndUpdate(req.params.id, { name, mobileNo, address }, { new: true });
    res.json(customer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Customer Summary
router.get('/:id/summary', async (req, res) => {
  try {
    const loans = await GoldLoan.find({ customer: req.params.id }).sort({ createdAt: -1 });
    const udhars = await Udhar.find({ customer: req.params.id }).sort({ createdAt: -1 });
    const bills = await Bill.find({ customer: req.params.id }).sort({ createdAt: -1 });
    
    res.json({
      loans, udhars, bills
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
