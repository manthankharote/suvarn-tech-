const express = require('express');
const router = express.Router();
const { GoldLoan, Udhar, Bill, Customer } = require('../models');

router.get('/', async (req, res) => {
  try {
    // Gold Loans
    const activeLoans = await GoldLoan.find({ status: 'active' });
    const outstandingLoanAmt = activeLoans.reduce((sum, loan) => sum + loan.currentBalance, 0);

    // Udhar
    const activeUdhars = await Udhar.find({ status: 'active' });
    const outstandingUdharAmt = activeUdhars.reduce((sum, udhar) => sum + udhar.currentBalance, 0);

    // Bills
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0,0,0,0);
    
    const monthlyBills = await Bill.find({ createdAt: { $gte: startOfMonth } });
    const monthlyRevenue = monthlyBills.reduce((sum, bill) => sum + bill.finalAmount, 0);

    // Customers
    const totalCustomers = await Customer.countDocuments();

    // Recent Activity (aggregate last 10 across modules)
    // Here we'll just grab the 5 most recently created/updated docs from each and sort them in memory
    const recentLoans = await GoldLoan.find().sort({ updatedAt: -1 }).limit(5).populate('customer');
    const recentUdhars = await Udhar.find().sort({ updatedAt: -1 }).limit(5).populate('customer');
    const recentBills = await Bill.find().sort({ createdAt: -1 }).limit(5).populate('customer');

    let activities = [];
    
    recentLoans.forEach(l => {
      const lastTxn = l.transactions[l.transactions.length - 1];
      if (lastTxn) {
        activities.push({
          type: 'Gold Loan',
          id: l.loanNo,
          customer: l.customer?.name || 'Unknown',
          desc: `${lastTxn.type === 'credit' ? 'Paid' : 'Took'} ₹${lastTxn.amount}`,
          date: lastTxn.date,
          link: `/gold-loans/${l._id}`
        });
      }
    });

    recentUdhars.forEach(u => {
      const lastTxn = u.transactions[u.transactions.length - 1];
      if (lastTxn) {
        activities.push({
          type: 'Udhar',
          id: u.udharNo,
          customer: u.customer?.name || 'Unknown',
          desc: `${lastTxn.type === 'repaid' ? 'Paid back' : 'Borrowed'} ₹${lastTxn.amount}`,
          date: lastTxn.date,
          link: `/udhar/${u._id}`
        });
      }
    });

    recentBills.forEach(b => {
      activities.push({
        type: 'Bill',
        id: b.billNo,
        customer: b.customer?.name || b.walkInName || 'Walk-in',
        desc: `New bill ₹${b.finalAmount}`,
        date: b.createdAt,
        link: `/bills/${b._id}`
      });
    });

    activities.sort((a, b) => new Date(b.date) - new Date(a.date));
    activities = activities.slice(0, 10);

    res.json({
      stats: {
        activeLoansCount: activeLoans.length,
        outstandingLoanAmt,
        activeUdharsCount: activeUdhars.length,
        outstandingUdharAmt,
        monthlyBillsCount: monthlyBills.length,
        monthlyRevenue,
        totalCustomers
      },
      recentActivity: activities
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
