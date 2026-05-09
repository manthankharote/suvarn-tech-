const express = require('express');
const router = express.Router();
const { GoldLoan, Customer } = require('../models');

// Create Loan
router.post('/', async (req, res) => {
  try {
    const { customerMobile, customerName, customerAddress, goldDescription, weightGrams, purity, principalAmount, rateOfInterest, startDate, expectedReturnDate } = req.body;
    
    // Auto-register customer if not found
    let customer = await Customer.findOne({ mobileNo: customerMobile });
    if (!customer) {
      if (!customerName || !customerAddress) return res.status(400).json({ error: 'Customer name and address required for new customer' });
      customer = new Customer({ name: customerName, mobileNo: customerMobile, address: customerAddress, createdBy: req.admin._id });
      await customer.save();
    }

    const loan = new GoldLoan({
      customer: customer._id,
      goldDescription,
      weightGrams,
      purity: purity || '22K',
      principalAmount,
      rateOfInterest,
      currentBalance: principalAmount,
      startDate: startDate || new Date(),
      expectedReturnDate: expectedReturnDate || null,
      transactions: [{
        type: 'disbursed',
        amount: principalAmount,
        note: 'Initial disbursement',
        balanceAfter: principalAmount,
        date: new Date()
      }]
    });

    await loan.save();
    res.status(201).json(loan);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// List Loans
router.get('/', async (req, res) => {
  try {
    const { status, search } = req.query;
    let query = {};
    if (status && status !== 'all') query.status = status;
    
    let loans = await GoldLoan.find(query).populate('customer').sort({ createdAt: -1 });
    
    if (search) {
       loans = loans.filter(l => 
         l.customer.name.toLowerCase().includes(search.toLowerCase()) || 
         l.loanNo.toLowerCase().includes(search.toLowerCase())
       );
    }
    
    res.json(loans);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Loan Detail
router.get('/:id', async (req, res) => {
  try {
    const loan = await GoldLoan.findById(req.params.id).populate('customer');
    if (!loan) return res.status(404).json({ error: 'Loan not found' });
    res.json(loan);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add Transaction (credit/debit)
router.post('/:id/transaction', async (req, res) => {
  try {
    const { type, amount, note, date } = req.body;
    const loan = await GoldLoan.findById(req.params.id);
    if (!loan) return res.status(404).json({ error: 'Loan not found' });
    if (loan.status === 'closed') return res.status(400).json({ error: 'Cannot add transaction to closed loan' });

    let newBalance = loan.currentBalance;
    if (type === 'credit') {
      newBalance -= amount;
    } else if (type === 'debit') {
      newBalance += amount;
    } else {
      return res.status(400).json({ error: 'Invalid transaction type' });
    }

    loan.currentBalance = newBalance;
    loan.transactions.push({
      type, amount, note, balanceAfter: newBalance, date: date || new Date()
    });

    await loan.save();
    res.json(loan);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Close Loan
router.put('/:id/close', async (req, res) => {
  try {
    const loan = await GoldLoan.findById(req.params.id);
    if (!loan) return res.status(404).json({ error: 'Loan not found' });
    
    loan.status = 'closed';
    loan.closedDate = new Date();
    await loan.save();
    res.json(loan);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Live interest
router.get('/:id/interest', async (req, res) => {
  try {
     const loan = await GoldLoan.findById(req.params.id);
     if (!loan) return res.status(404).json({ error: 'Loan not found' });
     res.json(loan.interestSummary);
  } catch (err) {
     res.status(500).json({ error: err.message });
  }
});

module.exports = router;
