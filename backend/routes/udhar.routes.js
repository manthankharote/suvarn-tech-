const express = require('express');
const router = express.Router();
const { Udhar, Customer } = require('../models');

// Create Udhar
router.post('/', async (req, res) => {
  try {
    const { customerMobile, customerName, customerAddress, firstItemName, firstAmount, note } = req.body;
    
    // Auto-register customer if not found
    let customer = await Customer.findOne({ mobileNo: customerMobile });
    if (!customer) {
      if (!customerName || !customerAddress) return res.status(400).json({ error: 'Customer name and address required' });
      customer = new Customer({ name: customerName, mobileNo: customerMobile, address: customerAddress, createdBy: req.admin._id });
      await customer.save();
    }

    const udhar = new Udhar({
      customer: customer._id,
      firstItemName: firstItemName || '',
      firstAmount,
      currentBalance: firstAmount,
      transactions: [{
        type: 'borrowed',
        itemName: firstItemName || '',
        amount: firstAmount,
        note: note || 'Initial Udhar',
        balanceAfter: firstAmount,
        date: new Date()
      }]
    });

    await udhar.save();
    res.status(201).json(udhar);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// List Udhar
router.get('/', async (req, res) => {
  try {
    const { status, search } = req.query;
    let query = {};
    if (status && status !== 'all') query.status = status;
    
    let udhars = await Udhar.find(query).populate('customer').sort({ createdAt: -1 });
    if (search) {
      udhars = udhars.filter(u => 
        u.customer.name.toLowerCase().includes(search.toLowerCase()) || 
        u.udharNo.toLowerCase().includes(search.toLowerCase())
      );
    }
    res.json(udhars);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Udhar Detail
router.get('/:id', async (req, res) => {
  try {
    const udhar = await Udhar.findById(req.params.id).populate('customer');
    if (!udhar) return res.status(404).json({ error: 'Udhar not found' });
    res.json(udhar);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add Transaction (borrowed/repaid)
router.post('/:id/transaction', async (req, res) => {
  try {
    const { type, itemName, amount, note, date } = req.body;
    const udhar = await Udhar.findById(req.params.id);
    if (!udhar) return res.status(404).json({ error: 'Udhar not found' });
    if (udhar.status === 'cleared') return res.status(400).json({ error: 'Cannot add transaction to cleared udhar' });

    let newBalance = udhar.currentBalance;
    if (type === 'borrowed') {
      newBalance += amount;
    } else if (type === 'repaid') {
      newBalance -= amount;
    } else {
      return res.status(400).json({ error: 'Invalid transaction type' });
    }

    udhar.currentBalance = newBalance;
    udhar.transactions.push({
      type, itemName: itemName || '', amount, note, balanceAfter: newBalance, date: date || new Date()
    });

    await udhar.save();
    res.json(udhar);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Clear Udhar
router.put('/:id/clear', async (req, res) => {
  try {
    const udhar = await Udhar.findById(req.params.id);
    if (!udhar) return res.status(404).json({ error: 'Udhar not found' });
    
    udhar.status = 'cleared';
    if(udhar.currentBalance > 0) {
      udhar.transactions.push({
         type: 'repaid',
         amount: udhar.currentBalance,
         note: 'Marked cleared manually',
         balanceAfter: 0,
         date: new Date()
      });
      udhar.currentBalance = 0;
    }
    await udhar.save();
    res.json(udhar);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
