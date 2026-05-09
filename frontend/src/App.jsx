import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Setup from './pages/Setup';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import GoldLoanList from './pages/GoldLoan/GoldLoanList';
import NewGoldLoan from './pages/GoldLoan/NewGoldLoan';
import GoldLoanDetail from './pages/GoldLoan/GoldLoanDetail';
import UdharList from './pages/Udhar/UdharList';
import NewUdhar from './pages/Udhar/NewUdhar';
import UdharDetail from './pages/Udhar/UdharDetail';
import BillList from './pages/Bill/BillList';
import NewBill from './pages/Bill/NewBill';
import BillDetail from './pages/Bill/BillDetail';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/setup" element={<Setup />} />
          
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/customers" element={<Customers />} />
            
            <Route path="/gold-loans" element={<GoldLoanList />} />
            <Route path="/gold-loans/new" element={<NewGoldLoan />} />
            <Route path="/gold-loans/:id" element={<GoldLoanDetail />} />
            
            <Route path="/udhar" element={<UdharList />} />
            <Route path="/udhar/new" element={<NewUdhar />} />
            <Route path="/udhar/:id" element={<UdharDetail />} />
            
            <Route path="/bills" element={<BillList />} />
            <Route path="/bills/new" element={<NewBill />} />
            <Route path="/bills/:id" element={<BillDetail />} />
            
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
