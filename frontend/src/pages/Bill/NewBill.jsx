import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { Search, Plus, Trash2 } from 'lucide-react';

const NewBill = () => {
  const navigate = useNavigate();
  const [mobileSearch, setMobileSearch] = useState('');
  const [customer, setCustomer] = useState(null); // Found existing customer
  const [walkIn, setWalkIn] = useState({ name: '', address: '' });
  
  const [items, setItems] = useState([
    { vastuName: '', vajan: '', bhav: '', majuri: '', itemTotal: 0 }
  ]);
  const [gstPercent, setGstPercent] = useState(0);
  const [paymentMode, setPaymentMode] = useState('cash');

  const searchCustomer = async () => {
    if (mobileSearch.length < 10) return;
    try {
      const { data } = await api.get(`/customers/by-mobile/${mobileSearch}`);
      setCustomer(data);
    } catch (err) {
      setCustomer(null); // Not found
    }
  };

  useEffect(() => {
    if (mobileSearch.length === 10) searchCustomer();
    else setCustomer(null);
  }, [mobileSearch]);

  const updateItem = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = value;
    
    // Auto calculate
    const vajan = parseFloat(newItems[index].vajan) || 0;
    const bhav = parseFloat(newItems[index].bhav) || 0;
    const majuri = parseFloat(newItems[index].majuri) || 0;
    newItems[index].itemTotal = (vajan * bhav) + majuri;
    
    setItems(newItems);
  };

  const addItem = () => setItems([...items, { vastuName: '', vajan: '', bhav: '', majuri: '', itemTotal: 0 }]);
  const removeItem = (index) => {
    if (items.length > 1) setItems(items.filter((_, i) => i !== index));
  };

  const grandTotal = items.reduce((sum, item) => sum + item.itemTotal, 0);
  const gstAmount = grandTotal * (gstPercent / 100);
  const finalAmount = grandTotal + gstAmount;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if(items.some(i => !i.vastuName || !i.vajan || !i.bhav)) return alert("Please fill all item details");

    const payload = {
      customerMobile: mobileSearch,
      walkInName: !customer ? walkIn.name : '',
      walkInAddress: !customer ? walkIn.address : '',
      items: items.map(i => ({...i, vajan: Number(i.vajan), bhav: Number(i.bhav), majuri: Number(i.majuri || 0)})),
      gstPercent: Number(gstPercent),
      paymentMode,
      notes: ''
    };

    try {
      const { data } = await api.post('/bills', payload);
      navigate(`/bills/${data._id}`);
    } catch (err) {
      alert(err.response?.data?.error || 'Error creating bill');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in">
      <h1 className="text-3xl font-display font-bold text-text-primary mb-6">Create New Bill</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Customer Section */}
        <div className="glass-card">
          <h2 className="text-lg font-semibold text-gold-primary mb-4 border-b border-border-gold/50 pb-2">Customer Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Mobile Number (Search)</label>
              <div className="relative">
                <input type="tel" className="input-field" placeholder="Enter mobile" value={mobileSearch} onChange={(e) => setMobileSearch(e.target.value)} />
                {customer && <span className="absolute right-3 top-2.5 text-xs bg-success/20 text-success px-2 py-1 rounded">Found ✓</span>}
              </div>
            </div>
            {customer ? (
              <div className="col-span-1 md:col-span-2 bg-success/10 border border-success/30 p-3 rounded-lg text-sm text-text-primary">
                <strong>Name:</strong> {customer.name} | <strong>Address:</strong> {customer.address}
              </div>
            ) : (
              <>
                <div>
                  <label className="label-text">Walk-in Name</label>
                  <input type="text" className="input-field" value={walkIn.name} onChange={(e) => setWalkIn({...walkIn, name: e.target.value})} required />
                </div>
                <div className="md:col-span-2">
                  <label className="label-text">Walk-in Address</label>
                  <input type="text" className="input-field" value={walkIn.address} onChange={(e) => setWalkIn({...walkIn, address: e.target.value})} />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Items Section */}
        <div className="glass-card overflow-x-auto">
          <h2 className="text-lg font-semibold text-gold-primary mb-4 border-b border-border-gold/50 pb-2">Items</h2>
          <table className="w-full text-left mb-4 min-w-[600px]">
            <thead>
              <tr className="text-sm text-text-secondary">
                <th className="pb-2">Vastu (Item Name)</th>
                <th className="pb-2 w-24">Vajan (g)</th>
                <th className="pb-2 w-28">Bhav (₹)</th>
                <th className="pb-2 w-28">Majuri (₹)</th>
                <th className="pb-2 w-32 text-right">Total (₹)</th>
                <th className="pb-2 w-10"></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <tr key={idx}>
                  <td className="pr-2 pb-2"><input type="text" className="input-field py-1 text-sm" value={item.vastuName} onChange={e => updateItem(idx, 'vastuName', e.target.value)} required /></td>
                  <td className="pr-2 pb-2"><input type="number" step="0.01" className="input-field py-1 text-sm" value={item.vajan} onChange={e => updateItem(idx, 'vajan', e.target.value)} required /></td>
                  <td className="pr-2 pb-2"><input type="number" className="input-field py-1 text-sm" value={item.bhav} onChange={e => updateItem(idx, 'bhav', e.target.value)} required /></td>
                  <td className="pr-2 pb-2"><input type="number" className="input-field py-1 text-sm" value={item.majuri} onChange={e => updateItem(idx, 'majuri', e.target.value)} /></td>
                  <td className="pb-2 text-right font-mono text-gold-light px-2">₹{item.itemTotal.toFixed(2)}</td>
                  <td className="pb-2 text-right">
                    <button type="button" onClick={() => removeItem(idx)} className="text-danger hover:bg-danger/20 p-1 rounded transition-colors"><Trash2 size={18} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button type="button" onClick={addItem} className="btn-secondary flex items-center space-x-1 text-sm">
            <Plus size={16} /> <span>Add Item</span>
          </button>
        </div>

        {/* Totals Section */}
        <div className="glass-card">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
            <div className="w-full md:w-1/3 space-y-4">
              <div>
                <label className="label-text">GST %</label>
                <select className="input-field" value={gstPercent} onChange={e => setGstPercent(e.target.value)}>
                  <option value="0">0%</option>
                  <option value="1.5">1.5%</option>
                  <option value="3">3%</option>
                  <option value="5">5%</option>
                </select>
              </div>
              <div>
                <label className="label-text">Payment Mode</label>
                <select className="input-field" value={paymentMode} onChange={e => setPaymentMode(e.target.value)}>
                  <option value="cash">Cash</option>
                  <option value="upi">UPI</option>
                  <option value="card">Card</option>
                  <option value="credit">Credit (Udhar)</option>
                </select>
              </div>
            </div>
            
            <div className="w-full md:w-auto bg-bg-elevated p-6 rounded-xl border border-border-gold min-w-[300px]">
              <div className="flex justify-between mb-2 text-text-secondary text-sm"><span>Grand Total:</span> <span className="font-mono">₹{grandTotal.toFixed(2)}</span></div>
              <div className="flex justify-between mb-4 text-text-secondary text-sm"><span>GST Amount:</span> <span className="font-mono">₹{gstAmount.toFixed(2)}</span></div>
              <div className="flex justify-between items-center border-t border-border-gold pt-4">
                <span className="text-lg font-bold text-text-primary">FINAL AMOUNT</span>
                <span className="text-2xl font-display font-bold text-gold-primary">₹ {finalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-4">
          <button type="button" onClick={() => navigate('/bills')} className="btn-secondary py-3 px-8">Cancel</button>
          <button type="submit" className="btn-primary py-3 px-10 text-lg">Generate Bill</button>
        </div>
      </form>
    </div>
  );
};

export default NewBill;
