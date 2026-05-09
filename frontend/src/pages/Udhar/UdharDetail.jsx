import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { ArrowLeft, Printer, Plus, CheckCircle2 } from 'lucide-react';
import { generateUdharPDF } from '../../utils/pdfGenerator';
import useAuth from '../../hooks/useAuth';

const UdharDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [udhar, setUdhar] = useState(null);
  const [modal, setModal] = useState({ show: false, type: '' });
  const [txnData, setTxnData] = useState({ amount: '', itemName: '', note: '' });

  const fetchUdhar = () => {
    api.get(`/udhar/${id}`).then(res => setUdhar(res.data)).catch(console.error);
  };

  useEffect(() => { fetchUdhar(); }, [id]);

  if (!udhar) return <div className="text-gold-primary p-8">Loading...</div>;

  const handleTxnSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/udhar/${id}/transaction`, { ...txnData, type: modal.type, amount: Number(txnData.amount) });
      setModal({ show: false, type: '' });
      setTxnData({ amount: '', itemName: '', note: '' });
      fetchUdhar();
    } catch (err) {
      alert(err.response?.data?.error || 'Transaction failed');
    }
  };

  const handleClear = async () => {
    if(!window.confirm('Are you sure you want to mark this Udhar as cleared?')) return;
    try {
      await api.put(`/udhar/${id}/clear`);
      fetchUdhar();
    } catch (err) {
      alert('Failed to clear');
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in">
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <button onClick={() => navigate('/udhar')} className="p-2 bg-bg-elevated rounded-full hover:bg-gold-primary/20 text-gold-primary transition-colors">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-2xl font-display font-bold text-text-primary">Udhar #{udhar.udharNo}</h1>
          <span className={`px-3 py-1 rounded-full text-xs font-bold border ${udhar.status === 'active' ? 'bg-warning/10 text-warning border-warning/30' : 'bg-success/10 text-success border-success/30'}`}>
            {udhar.status.toUpperCase()}
          </span>
        </div>
        <button onClick={() => generateUdharPDF(udhar, user)} className="btn-secondary flex items-center space-x-2">
          <Printer size={18} /> <span>Export PDF</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-card">
            <h2 className="text-lg font-bold text-gold-primary border-b border-border-gold/50 pb-2 mb-4">Customer Info</h2>
            <p className="font-medium text-lg text-text-primary mb-1">{udhar.customer?.name}</p>
            <p className="text-text-secondary mb-1">📱 {udhar.customer?.mobileNo}</p>
            <p className="text-text-secondary text-sm">📍 {udhar.customer?.address}</p>
          </div>

          <div className="glass-card bg-gradient-to-br from-bg-card to-danger/5 border-danger/20">
            <h2 className="text-lg font-bold text-danger border-b border-danger/20 pb-2 mb-4">Current Balance</h2>
            <div className="text-4xl font-mono font-bold text-danger mb-6">
              ₹ {udhar.currentBalance.toLocaleString('en-IN')}
            </div>
            
            {udhar.status === 'active' && (
              <div className="space-y-3">
                <button onClick={() => setModal({show: true, type: 'repaid'})} className="w-full btn-primary !from-success !to-green-400">
                  Customer Paid Back (Repaid)
                </button>
                <button onClick={() => setModal({show: true, type: 'borrowed'})} className="w-full btn-secondary border-danger text-danger hover:bg-danger/10">
                  Customer Took More (Borrowed)
                </button>
                {udhar.currentBalance > 0 && (
                  <button onClick={handleClear} className="w-full py-2 text-sm text-text-secondary hover:text-success flex items-center justify-center space-x-2">
                    <CheckCircle2 size={16} /> <span>Force Mark Cleared</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="glass-card h-full">
            <h2 className="text-lg font-bold text-gold-primary border-b border-border-gold/50 pb-2 mb-4">Transaction History</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-text-secondary text-sm border-b border-border-gold/30">
                    <th className="pb-2">Date</th>
                    <th className="pb-2">Type</th>
                    <th className="pb-2">Item</th>
                    <th className="pb-2 text-right">Amount (₹)</th>
                    <th className="pb-2 text-right">Balance After (₹)</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {udhar.transactions.map((t, i) => (
                    <tr key={i} className="border-b border-border-gold/10 hover:bg-bg-elevated transition-colors">
                      <td className="py-3 text-text-secondary">{new Date(t.date).toLocaleDateString('en-IN')}</td>
                      <td className="py-3">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${t.type === 'borrowed' ? 'bg-danger/20 text-danger' : 'bg-success/20 text-success'}`}>
                          {t.type.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3 text-text-secondary">{t.itemName || '-'}</td>
                      <td className="py-3 text-right font-mono text-text-primary">{t.amount.toLocaleString('en-IN')}</td>
                      <td className="py-3 text-right font-mono font-bold text-gold-light">{t.balanceAfter.toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      {modal.show && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="glass-card w-full max-w-sm">
            <h2 className={`text-xl font-display font-bold mb-4 ${modal.type === 'repaid' ? 'text-success' : 'text-danger'}`}>
              {modal.type === 'repaid' ? 'Add Repayment' : 'Add Borrowing'}
            </h2>
            <form onSubmit={handleTxnSubmit} className="space-y-4">
              {modal.type === 'borrowed' && (
                <div>
                  <label className="label-text">Item Name (Optional)</label>
                  <input type="text" className="input-field" value={txnData.itemName} onChange={e => setTxnData({...txnData, itemName: e.target.value})} />
                </div>
              )}
              <div>
                <label className="label-text">Amount (₹)</label>
                <input type="number" className="input-field" value={txnData.amount} onChange={e => setTxnData({...txnData, amount: e.target.value})} required min="1" max={modal.type === 'repaid' ? udhar.currentBalance : undefined} />
              </div>
              <div>
                <label className="label-text">Note (Optional)</label>
                <input type="text" className="input-field" value={txnData.note} onChange={e => setTxnData({...txnData, note: e.target.value})} />
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={() => setModal({show: false, type: ''})} className="btn-secondary">Cancel</button>
                <button type="submit" className={`btn-primary ${modal.type === 'repaid' ? '!from-success !to-green-400' : '!from-danger !to-red-400'}`}>Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UdharDetail;
