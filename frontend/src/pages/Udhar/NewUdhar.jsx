import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

const NewUdhar = () => {
  const navigate = useNavigate();
  const [mobileSearch, setMobileSearch] = useState('');
  const [customer, setCustomer] = useState(null);
  
  const [formData, setFormData] = useState({
    customerName: '',
    customerAddress: '',
    firstItemName: '',
    firstAmount: '',
    note: ''
  });

  useEffect(() => {
    if (mobileSearch.length === 10) {
      api.get(`/customers/by-mobile/${mobileSearch}`)
         .then(res => setCustomer(res.data))
         .catch(() => setCustomer(null));
    } else {
      setCustomer(null);
    }
  }, [mobileSearch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        customerMobile: mobileSearch,
        customerName: customer ? undefined : formData.customerName,
        customerAddress: customer ? undefined : formData.customerAddress,
        firstItemName: formData.firstItemName,
        firstAmount: Number(formData.firstAmount),
        note: formData.note
      };
      const { data } = await api.post('/udhar', payload);
      navigate(`/udhar/${data._id}`);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to create Udhar');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in">
      <h1 className="text-3xl font-display font-bold text-text-primary mb-6">Create New Udhar</h1>
      
      <form onSubmit={handleSubmit} className="glass-card space-y-6">
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gold-primary border-b border-border-gold/50 pb-2">Customer Info</h2>
          <div>
            <label className="label-text">Mobile Number</label>
            <div className="relative">
              <input type="tel" className="input-field" value={mobileSearch} onChange={e => setMobileSearch(e.target.value)} required />
              {customer && <span className="absolute right-3 top-2.5 text-xs bg-success/20 text-success px-2 py-1 rounded">Existing Customer ✓</span>}
            </div>
          </div>
          
          {customer ? (
             <div className="bg-bg-elevated p-4 rounded-lg border border-border-gold">
               <p className="text-text-primary font-medium">{customer.name}</p>
               <p className="text-text-secondary text-sm mt-1">{customer.address}</p>
             </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label-text">Full Name</label>
                <input type="text" className="input-field" value={formData.customerName} onChange={e => setFormData({...formData, customerName: e.target.value})} required={!customer} />
              </div>
              <div>
                <label className="label-text">Address</label>
                <input type="text" className="input-field" value={formData.customerAddress} onChange={e => setFormData({...formData, customerAddress: e.target.value})} required={!customer} />
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4 pt-4">
          <h2 className="text-lg font-semibold text-gold-primary border-b border-border-gold/50 pb-2">Udhar Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Item Name (Optional)</label>
              <input type="text" className="input-field" placeholder="e.g. Ring, Cash" value={formData.firstItemName} onChange={e => setFormData({...formData, firstItemName: e.target.value})} />
            </div>
            <div>
              <label className="label-text">Amount (₹)</label>
              <input type="number" className="input-field" min="1" value={formData.firstAmount} onChange={e => setFormData({...formData, firstAmount: e.target.value})} required />
            </div>
            <div className="md:col-span-2">
              <label className="label-text">Initial Note (Optional)</label>
              <input type="text" className="input-field" value={formData.note} onChange={e => setFormData({...formData, note: e.target.value})} />
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-4 pt-4 border-t border-border-gold/50">
          <button type="button" onClick={() => navigate('/udhar')} className="btn-secondary">Cancel</button>
          <button type="submit" className="btn-primary">Create Udhar</button>
        </div>
      </form>
    </div>
  );
};

export default NewUdhar;
