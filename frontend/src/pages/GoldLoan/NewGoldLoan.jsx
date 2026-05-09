import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

const NewGoldLoan = () => {
  const navigate = useNavigate();
  const [mobileSearch, setMobileSearch] = useState('');
  const [customer, setCustomer] = useState(null);
  
  const [formData, setFormData] = useState({
    customerName: '',
    customerAddress: '',
    goldDescription: '',
    weightGrams: '',
    purity: '22K',
    principalAmount: '',
    rateOfInterest: '2',
    startDate: new Date().toISOString().split('T')[0],
    expectedReturnDate: ''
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
        goldDescription: formData.goldDescription,
        weightGrams: Number(formData.weightGrams),
        purity: formData.purity,
        principalAmount: Number(formData.principalAmount),
        rateOfInterest: Number(formData.rateOfInterest),
        startDate: formData.startDate,
        expectedReturnDate: formData.expectedReturnDate || undefined
      };
      const { data } = await api.post('/gold-loans', payload);
      navigate(`/gold-loans/${data._id}`);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to create Loan');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in">
      <h1 className="text-3xl font-display font-bold text-text-primary mb-6">New Gold Loan</h1>
      
      <form onSubmit={handleSubmit} className="glass-card space-y-6">
        {/* Step 1: Customer */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gold-primary border-b border-border-gold/50 pb-2">1. Customer Info</h2>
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

        {/* Step 2: Gold */}
        <div className="space-y-4 pt-4">
          <h2 className="text-lg font-semibold text-gold-primary border-b border-border-gold/50 pb-2">2. Gold Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-3">
              <label className="label-text">Gold Description</label>
              <input type="text" className="input-field" placeholder="e.g. 22K Necklace, 2 Bangles" value={formData.goldDescription} onChange={e => setFormData({...formData, goldDescription: e.target.value})} required />
            </div>
            <div>
              <label className="label-text">Weight (grams)</label>
              <input type="number" step="0.01" className="input-field" value={formData.weightGrams} onChange={e => setFormData({...formData, weightGrams: e.target.value})} required />
            </div>
            <div>
              <label className="label-text">Purity</label>
              <select className="input-field" value={formData.purity} onChange={e => setFormData({...formData, purity: e.target.value})}>
                <option value="18K">18K</option>
                <option value="22K">22K</option>
                <option value="24K">24K</option>
                <option value="916">916</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
        </div>

        {/* Step 3: Terms */}
        <div className="space-y-4 pt-4">
          <h2 className="text-lg font-semibold text-gold-primary border-b border-border-gold/50 pb-2">3. Loan Terms</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Principal Amount (₹)</label>
              <input type="number" className="input-field" value={formData.principalAmount} onChange={e => setFormData({...formData, principalAmount: e.target.value})} required />
            </div>
            <div>
              <label className="label-text">Interest Rate (% per month)</label>
              <input type="number" step="0.1" className="input-field" value={formData.rateOfInterest} onChange={e => setFormData({...formData, rateOfInterest: e.target.value})} required />
            </div>
            <div>
              <label className="label-text">Start Date</label>
              <input type="date" className="input-field" value={formData.startDate} onChange={e => setFormData({...formData, startDate: e.target.value})} required />
            </div>
            <div>
              <label className="label-text">Expected Return Date (Optional)</label>
              <input type="date" className="input-field" value={formData.expectedReturnDate} onChange={e => setFormData({...formData, expectedReturnDate: e.target.value})} />
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-4 pt-4 border-t border-border-gold/50">
          <button type="button" onClick={() => navigate('/gold-loans')} className="btn-secondary">Cancel</button>
          <button type="submit" className="btn-primary">Create Loan</button>
        </div>
      </form>
    </div>
  );
};

export default NewGoldLoan;
