const mongoose = require('mongoose');

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 1. ADMIN SCHEMA
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const AdminSchema = new mongoose.Schema({
  username:     { type: String, required: true, unique: true, trim: true, lowercase: true },
  passwordHash: { type: String, required: true },
  shopName:     { type: String, required: true, default: 'Suvarna Jewellers' },
  shopAddress:  { type: String, default: '' },
  shopPhone:    { type: String, default: '' },
  gstNo:        { type: String, default: '' },
  logoUrl:      { type: String, default: '' },
}, { timestamps: true });

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 2. CUSTOMER SCHEMA
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const CustomerSchema = new mongoose.Schema({
  name:      { type: String, required: true, trim: true },
  mobileNo:  { type: String, required: true, unique: true, trim: true },
  address:   { type: String, required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
}, { timestamps: true });

CustomerSchema.index({ mobileNo: 1 });
CustomerSchema.index({ name: 'text' });

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 3. GOLD LOAN SCHEMA
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const GoldLoanTxnSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['disbursed', 'credit', 'debit'],
    required: true,
    // disbursed = initial cash given to customer
    // credit    = customer pays back money  → balance ↓
    // debit     = customer takes more money → balance ↑
  },
  amount:       { type: Number, required: true, min: 0 },
  note:         { type: String, default: '' },
  balanceAfter: { type: Number, required: true },
  date:         { type: Date, default: Date.now },
}, { _id: true, timestamps: false });

const GoldLoanSchema = new mongoose.Schema({
  loanNo:   { type: String, unique: true, sparse: true }, // GL-20240115-001

  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true,
    index: true,
  },

  // ── Gold Item Details ─────────────────────────────────────────
  goldDescription: { type: String, required: true }, // "22K Necklace + 2 Bangles"
  weightGrams:     { type: Number, required: true },  // total weight in grams
  purity: {
    type: String,
    enum: ['18K', '22K', '24K', '916', 'Other'],
    default: '22K',
  },

  // ── Financial Details ─────────────────────────────────────────
  principalAmount: { type: Number, required: true }, // original cash disbursed
  rateOfInterest:  { type: Number, required: true }, // % per MONTH (e.g. 2 = 2%/month)
  currentBalance:  { type: Number, required: true }, // outstanding principal only

  // ── Dates ─────────────────────────────────────────────────────
  startDate:          { type: Date, required: true },
  expectedReturnDate: { type: Date, default: null }, // optional, set by admin

  // ── Status ────────────────────────────────────────────────────
  status: {
    type: String,
    enum: ['active', 'closed', 'overdue'],
    default: 'active',
    index: true,
  },
  closedDate: { type: Date, default: null },

  transactions: [GoldLoanTxnSchema],
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// ── Virtual: live interest calculation ───────────────────────────
GoldLoanSchema.virtual('interestSummary').get(function () {
  const now = new Date();
  const start = new Date(this.startDate);
  const diffMs = now - start;
  const diffDays = Math.max(0, Math.floor(diffMs / 86400000));
  const diffMonths = diffDays / 30;
  const interestAccrued = (this.principalAmount * this.rateOfInterest / 100) * diffMonths;
  const totalDue = this.currentBalance + interestAccrued;
  return {
    diffDays,
    diffMonths: +diffMonths.toFixed(2),
    interestAccrued: +interestAccrued.toFixed(2),
    totalDue: +totalDue.toFixed(2),
  };
});

// ── Pre-save: auto-generate loanNo ───────────────────────────────
GoldLoanSchema.pre('save', async function (next) {
  if (!this.loanNo) {
    const d = new Date();
    const ds = `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`;
    const count = await mongoose.model('GoldLoan').countDocuments();
    this.loanNo = `GL-${ds}-${String(count + 1).padStart(3, '0')}`;
  }
  // Auto-mark overdue
  if (this.expectedReturnDate && new Date() > this.expectedReturnDate && this.status === 'active') {
    this.status = 'overdue';
  }
  next();
});

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 4. UDHAR SCHEMA
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const UdharTxnSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['borrowed', 'repaid'],
    required: true,
    // borrowed = customer took more  → balance ↑
    // repaid   = customer paid back  → balance ↓
  },
  itemName:     { type: String, default: '' }, // what item was taken (for borrowed)
  amount:       { type: Number, required: true, min: 0 },
  note:         { type: String, default: '' },
  balanceAfter: { type: Number, required: true },
  date:         { type: Date, default: Date.now },
}, { _id: true, timestamps: false });

const UdharSchema = new mongoose.Schema({
  udharNo:  { type: String, unique: true, sparse: true }, // UD-20240115-001

  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true,
    index: true,
  },

  // ── Opening Entry ─────────────────────────────────────────────
  firstItemName:  { type: String, default: '' }, // what was taken first time
  firstAmount:    { type: Number, required: true },
  currentBalance: { type: Number, required: true }, // total outstanding

  status: {
    type: String,
    enum: ['active', 'cleared'],
    default: 'active',
    index: true,
  },

  transactions: [UdharTxnSchema],
}, { timestamps: true });

// ── Pre-save: auto-generate udharNo ──────────────────────────────
UdharSchema.pre('save', async function (next) {
  if (!this.udharNo) {
    const d = new Date();
    const ds = `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`;
    const count = await mongoose.model('Udhar').countDocuments();
    this.udharNo = `UD-${ds}-${String(count + 1).padStart(3, '0')}`;
  }
  // Auto-clear if balance is 0
  if (this.currentBalance <= 0) this.status = 'cleared';
  next();
});

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 5. BILL SCHEMA
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const BillItemSchema = new mongoose.Schema({
  vastuName:  { type: String, required: true },   // item name (vastu)
  vajan:      { type: Number, required: true },   // weight in grams
  bhav:       { type: Number, required: true },   // market price per gram
  majuri:     { type: Number, default: 0 },       // making charges (flat ₹)
  itemTotal:  { type: Number, required: true },   // = (vajan × bhav) + majuri
}, { _id: true });

const BillSchema = new mongoose.Schema({
  billNo: { type: String, unique: true, sparse: true }, // BL-20240115-001

  // ── Customer (registered OR walk-in) ─────────────────────────
  customer:      { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', default: null },
  walkInName:    { type: String, default: '' }, // used when customer not registered
  walkInMobile:  { type: String, default: '' },
  walkInAddress: { type: String, default: '' },

  // ── Items ─────────────────────────────────────────────────────
  items: {
    type: [BillItemSchema],
    required: true,
    validate: {
      validator: v => Array.isArray(v) && v.length > 0,
      message: 'Bill must have at least one item',
    },
  },

  // ── Totals (computed on backend before save) ──────────────────
  grandTotal:  { type: Number, required: true }, // Σ itemTotals
  gstPercent:  { type: Number, default: 0 },     // 0 / 1.5 / 3 / 5
  gstAmount:   { type: Number, default: 0 },     // grandTotal × gstPercent/100
  finalAmount: { type: Number, required: true }, // grandTotal + gstAmount

  // ── Payment ───────────────────────────────────────────────────
  paymentMode: {
    type: String,
    enum: ['cash', 'upi', 'card', 'credit'],
    default: 'cash',
  },
  notes: { type: String, default: '' },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// ── Virtual: display customer name ───────────────────────────────
BillSchema.virtual('customerName').get(function () {
  return this.customer?.name || this.walkInName || 'Walk-in Customer';
});

BillSchema.virtual('customerMobile').get(function () {
  return this.customer?.mobileNo || this.walkInMobile || '';
});

// ── Pre-save: auto-generate billNo + compute totals ───────────────
BillSchema.pre('save', async function (next) {
  if (!this.billNo) {
    const d = new Date();
    const ds = `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`;
    const count = await mongoose.model('Bill').countDocuments();
    this.billNo = `BL-${ds}-${String(count + 1).padStart(3, '0')}`;
  }
  // Recompute totals server-side for safety
  this.items.forEach(item => {
    item.itemTotal = +(item.vajan * item.bhav + (item.majuri || 0)).toFixed(2);
  });
  this.grandTotal = +this.items.reduce((s, i) => s + i.itemTotal, 0).toFixed(2);
  this.gstAmount  = +(this.grandTotal * (this.gstPercent || 0) / 100).toFixed(2);
  this.finalAmount = +(this.grandTotal + this.gstAmount).toFixed(2);
  next();
});

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// EXPORTS
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const Admin    = mongoose.model('Admin',    AdminSchema);
const Customer = mongoose.model('Customer', CustomerSchema);
const GoldLoan = mongoose.model('GoldLoan', GoldLoanSchema);
const Udhar    = mongoose.model('Udhar',    UdharSchema);
const Bill     = mongoose.model('Bill',     BillSchema);

module.exports = { Admin, Customer, GoldLoan, Udhar, Bill };
