import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Plus, Search, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';

const UdharList = () => {
  const [udhars, setUdhars] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');

  useEffect(() => {
    fetchUdhars();
  }, [status]);

  const fetchUdhars = async () => {
    try {
      const { data } = await api.get(`/udhar?status=${status}`);
      setUdhars(data);
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = udhars.filter(u => 
    u.udharNo.toLowerCase().includes(search.toLowerCase()) || 
    (u.customer?.name || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-display font-bold text-text-primary">Udhar Management</h1>
        <Link to="/udhar/new" className="btn-primary flex items-center space-x-2">
          <Plus size={18} /> <span>New Udhar</span>
        </Link>
      </div>

      <div className="glass-card">
        <div className="flex flex-col md:flex-row justify-between mb-6 gap-4">
          <div className="relative w-full md:w-96">
            <Search size={18} className="absolute left-3 top-3 text-text-secondary" />
            <input type="text" className="input-field pl-10" placeholder="Search by Udhar No or Customer..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="flex space-x-2 bg-bg-elevated p-1 rounded-lg border border-border-gold w-fit">
            <button onClick={() => setStatus('all')} className={`px-4 py-1.5 rounded-md text-sm transition-colors ${status === 'all' ? 'bg-gold-primary text-bg-dark font-bold' : 'text-text-secondary'}`}>All</button>
            <button onClick={() => setStatus('active')} className={`px-4 py-1.5 rounded-md text-sm transition-colors ${status === 'active' ? 'bg-gold-primary text-bg-dark font-bold' : 'text-text-secondary'}`}>Active</button>
            <button onClick={() => setStatus('cleared')} className={`px-4 py-1.5 rounded-md text-sm transition-colors ${status === 'cleared' ? 'bg-gold-primary text-bg-dark font-bold' : 'text-text-secondary'}`}>Cleared</button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-gold/50 text-text-secondary text-sm">
                <th className="pb-3 px-4 font-medium">Udhar No</th>
                <th className="pb-3 px-4 font-medium">Customer</th>
                <th className="pb-3 px-4 font-medium">First Item</th>
                <th className="pb-3 px-4 font-medium text-right">Balance</th>
                <th className="pb-3 px-4 font-medium text-center">Status</th>
                <th className="pb-3 px-4 font-medium text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u._id} className="border-b border-border-gold/20 hover:bg-bg-elevated transition-colors">
                  <td className="py-4 px-4 font-mono text-gold-light">{u.udharNo}</td>
                  <td className="py-4 px-4 font-medium">{u.customer?.name}</td>
                  <td className="py-4 px-4 text-text-secondary">{u.firstItemName || 'Cash'}</td>
                  <td className="py-4 px-4 text-right font-mono font-bold text-danger">₹ {u.currentBalance.toLocaleString('en-IN')}</td>
                  <td className="py-4 px-4 text-center">
                    <span className={`px-2 py-1 text-xs rounded-full border ${u.status === 'active' ? 'bg-warning/10 text-warning border-warning/30' : 'bg-success/10 text-success border-success/30'}`}>
                      {u.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <Link to={`/udhar/${u._id}`} className="text-gold-primary hover:text-gold-light inline-flex items-center space-x-1">
                      <FileText size={16} /> <span>View</span>
                    </Link>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan="6" className="py-8 text-center text-text-secondary">No udhar records found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default UdharList;
