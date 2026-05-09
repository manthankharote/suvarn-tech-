require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { verifyToken } = require('./middleware/auth.middleware');

const app = express();

app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Routes
const authRoutes = require('./routes/auth.routes');
const customerRoutes = require('./routes/customer.routes');
const goldLoanRoutes = require('./routes/goldloan.routes');
const udharRoutes = require('./routes/udhar.routes');
const billRoutes = require('./routes/bill.routes');
const dashboardRoutes = require('./routes/dashboard.routes');

app.use('/api/auth', authRoutes);
app.use('/api/customers', verifyToken, customerRoutes);
app.use('/api/gold-loans', verifyToken, goldLoanRoutes);
app.use('/api/udhar', verifyToken, udharRoutes);
app.use('/api/bills', verifyToken, billRoutes);
app.use('/api/dashboard', verifyToken, dashboardRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
