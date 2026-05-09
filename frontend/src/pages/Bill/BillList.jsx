import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Plus, Search, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';

const BillList = () => {
  const [bills, setBills] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchBills();
  }, []);

  const fetchBills = async () => {
    try {
      const { data } = await api.get('/bills');
      setBills(data);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredBills = bills.filter(b => 
    b.billNo.toLowerCase().includes(search.toLowerCase()) || 
    (b.customer?.name || b.walkInName || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-display font-bold text-text-primary">Bills & Invoices</h1>
        <Link to="/bills/new" className="btn-primary flex items-center space-x-2">
          <Plus size={18} /> <span>New Bill</span>
        </Link>
      </div>

      <div className="glass-card">
        <div className="relative mb-6 max-w-md">
          <Search size={18} className="absolute left-3 top-3 text-text-secondary" />
          <input
            type="text"
            className="input-field pl-10"
            placeholder="Search by Bill No or Customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-gold/50 text-text-secondary text-sm">
                <th className="pb-3 px-4 font-medium">Bill No</th>
                <th className="pb-3 px-4 font-medium">Customer</th>
                <th className="pb-3 px-4 font-medium">Date</th>
                <th className="pb-3 px-4 font-medium text-right">Final Amount</th>
                <th className="pb-3 px-4 font-medium text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBills.map(b => (
                <tr key={b._id} className="border-b border-border-gold/20 hover:bg-bg-elevated transition-colors">
                  <td className="py-4 px-4 font-mono text-gold-light">{b.billNo}</td>
                  <td className="py-4 px-4 font-medium">{b.customer?.name || b.walkInName || 'Walk-in'}</td>
                  <td className="py-4 px-4 text-text-secondary">{new Date(b.createdAt).toLocaleDateString('en-IN')}</td>
                  <td className="py-4 px-4 text-right font-mono font-bold text-text-primary">₹ {b.finalAmount.toLocaleString('en-IN')}</td>
                  <td className="py-4 px-4 text-center">
                    <Link to={`/bills/${b._id}`} className="text-gold-primary hover:text-gold-light inline-flex items-center space-x-1">
                      <FileText size={16} /> <span>View</span>
                    </Link>
                  </td>
                </tr>
              ))}
              {filteredBills.length === 0 && (
                <tr><td colSpan="5" className="py-8 text-center text-text-secondary">No bills found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default BillList;
