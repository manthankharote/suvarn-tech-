import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Plus, Search, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';

const GoldLoanList = () => {
  const [loans, setLoans] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');

  useEffect(() => {
    fetchLoans();
  }, [status]);

  const fetchLoans = async () => {
    try {
      const { data } = await api.get(`/gold-loans?status=${status}`);
      setLoans(data);
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = loans.filter(l => 
    l.loanNo.toLowerCase().includes(search.toLowerCase()) || 
    (l.customer?.name || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-display font-bold text-text-primary">Gold Loans</h1>
        <Link to="/gold-loans/new" className="btn-primary flex items-center space-x-2">
          <Plus size={18} /> <span>New Loan</span>
        </Link>
      </div>

      <div className="glass-card">
        <div className="flex flex-col md:flex-row justify-between mb-6 gap-4">
          <div className="relative w-full md:w-96">
            <Search size={18} className="absolute left-3 top-3 text-text-secondary" />
            <input type="text" className="input-field pl-10" placeholder="Search by Loan No or Customer..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="flex space-x-2 bg-bg-elevated p-1 rounded-lg border border-border-gold w-fit">
            <button onClick={() => setStatus('all')} className={`px-4 py-1.5 rounded-md text-sm transition-colors ${status === 'all' ? 'bg-gold-primary text-bg-dark font-bold' : 'text-text-secondary'}`}>All</button>
            <button onClick={() => setStatus('active')} className={`px-4 py-1.5 rounded-md text-sm transition-colors ${status === 'active' ? 'bg-gold-primary text-bg-dark font-bold' : 'text-text-secondary'}`}>Active</button>
            <button onClick={() => setStatus('closed')} className={`px-4 py-1.5 rounded-md text-sm transition-colors ${status === 'closed' ? 'bg-gold-primary text-bg-dark font-bold' : 'text-text-secondary'}`}>Closed</button>
            <button onClick={() => setStatus('overdue')} className={`px-4 py-1.5 rounded-md text-sm transition-colors ${status === 'overdue' ? 'bg-gold-primary text-bg-dark font-bold' : 'text-text-secondary'}`}>Overdue</button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-gold/50 text-text-secondary text-sm">
                <th className="pb-3 px-4 font-medium">Loan No</th>
                <th className="pb-3 px-4 font-medium">Customer</th>
                <th className="pb-3 px-4 font-medium">Gold</th>
                <th className="pb-3 px-4 font-medium text-right">Principal</th>
                <th className="pb-3 px-4 font-medium text-center">Status</th>
                <th className="pb-3 px-4 font-medium text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(l => (
                <tr key={l._id} className="border-b border-border-gold/20 hover:bg-bg-elevated transition-colors">
                  <td className="py-4 px-4 font-mono text-gold-light">{l.loanNo}</td>
                  <td className="py-4 px-4 font-medium">{l.customer?.name}</td>
                  <td className="py-4 px-4 text-text-secondary truncate max-w-[150px]">{l.goldDescription} ({l.weightGrams}g)</td>
                  <td className="py-4 px-4 text-right font-mono font-bold text-text-primary">₹ {l.principalAmount.toLocaleString('en-IN')}</td>
                  <td className="py-4 px-4 text-center">
                    <span className={`px-2 py-1 text-xs rounded-full border ${l.status === 'active' ? 'bg-success/10 text-success border-success/30' : l.status === 'overdue' ? 'bg-danger/10 text-danger border-danger/30' : 'bg-bg-dark text-text-secondary border-border-gold'}`}>
                      {l.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <Link to={`/gold-loans/${l._id}`} className="text-gold-primary hover:text-gold-light inline-flex items-center space-x-1">
                      <FileText size={16} /> <span>View</span>
                    </Link>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan="6" className="py-8 text-center text-text-secondary">No gold loans found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default GoldLoanList;
