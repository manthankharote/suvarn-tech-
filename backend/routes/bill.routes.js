const express = require('express');
const router = express.Router();
const { Bill, Customer } = require('../models');

// Create Bill
router.post('/', async (req, res) => {
  try {
    const { customerMobile, walkInName, walkInAddress, items, gstPercent, paymentMode, notes } = req.body;
    
    let customerId = null;
    let walkMobile = customerMobile;

    if (customerMobile) {
      const customer = await Customer.findOne({ mobileNo: customerMobile });
      if (customer) {
        customerId = customer._id;
      }
    }

    const bill = new Bill({
      customer: customerId,
      walkInName: !customerId ? walkInName : '',
      walkInMobile: !customerId ? walkMobile : '',
      walkInAddress: !customerId ? walkInAddress : '',
      items,
      gstPercent,
      paymentMode,
      notes
    });

    await bill.save();
    res.status(201).json(bill);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// List Bills
router.get('/', async (req, res) => {
  try {
    const bills = await Bill.find().populate('customer').sort({ createdAt: -1 });
    res.json(bills);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Bill Detail
router.get('/:id', async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id).populate('customer');
    if (!bill) return res.status(404).json({ error: 'Bill not found' });
    res.json(bill);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete Bill (admin only)
router.delete('/:id', async (req, res) => {
  try {
    const bill = await Bill.findByIdAndDelete(req.params.id);
    if (!bill) return res.status(404).json({ error: 'Bill not found' });
    res.json({ message: 'Bill deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
