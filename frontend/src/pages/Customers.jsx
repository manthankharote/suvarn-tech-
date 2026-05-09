import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { Search, Plus } from 'lucide-react';

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: '', mobileNo: '', address: '' });

  const fetchCustomers = async () => {
    try {
      const { data } = await api.get(`/customers?search=${search}`);
      setCustomers(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchCustomers();
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/customers', formData);
      setShowModal(false);
      setFormData({ name: '', mobileNo: '', address: '' });
      fetchCustomers();
    } catch (err) {
      alert(err.response?.data?.error || 'Error creating customer');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-display font-bold text-text-primary">Customers</h1>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center space-x-2">
          <Plus size={18} /> <span>Register Customer</span>
        </button>
      </div>

      <div className="glass-card">
        <div className="relative mb-6">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search size={18} className="text-text-secondary" />
          </div>
          <input
            type="text"
            className="input-field pl-10"
            placeholder="Search by name or mobile..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-gold/50 text-text-secondary text-sm">
                <th className="pb-3 px-4 font-medium">Name</th>
                <th className="pb-3 px-4 font-medium">Mobile</th>
                <th className="pb-3 px-4 font-medium">Address</th>
                <th className="pb-3 px-4 font-medium">Registered On</th>
              </tr>
            </thead>
            <tbody>
              {customers.map(c => (
                <tr key={c._id} className="border-b border-border-gold/20 hover:bg-bg-elevated transition-colors">
                  <td className="py-4 px-4 font-medium text-text-primary">{c.name}</td>
                  <td className="py-4 px-4 text-text-secondary">{c.mobileNo}</td>
                  <td className="py-4 px-4 text-text-secondary truncate max-w-xs">{c.address}</td>
                  <td className="py-4 px-4 text-text-secondary">{new Date(c.createdAt).toLocaleDateString('en-IN')}</td>
                </tr>
              ))}
              {customers.length === 0 && (
                <tr><td colSpan="4" className="py-8 text-center text-text-secondary">No customers found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="glass-card w-full max-w-md">
            <h2 className="text-xl font-display font-bold text-gold-light mb-4">Register New Customer</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label-text">Full Name</label>
                <input type="text" className="input-field" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
              </div>
              <div>
                <label className="label-text">Mobile Number</label>
                <input type="tel" className="input-field" pattern="[0-9]{10}" placeholder="10 digits" value={formData.mobileNo} onChange={e => setFormData({...formData, mobileNo: e.target.value})} required />
              </div>
              <div>
                <label className="label-text">Address</label>
                <textarea className="input-field" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} required rows="2"></textarea>
              </div>
              <div className="flex justify-end space-x-3 pt-4 border-t border-border-gold/50">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Register</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Customers;
