import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { ArrowLeft, Printer, CheckCircle2, Clock, CalendarDays } from 'lucide-react';
import { generateLoanPDF } from '../../utils/pdfGenerator';
import useAuth from '../../hooks/useAuth';

const GoldLoanDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loan, setLoan] = useState(null);
  const [interest, setInterest] = useState(null);
  const [modal, setModal] = useState({ show: false, type: '' });
  const [txnData, setTxnData] = useState({ amount: '', note: '' });

  const fetchLoanData = () => {
    api.get(`/gold-loans/${id}`).then(res => setLoan(res.data)).catch(console.error);
    api.get(`/gold-loans/${id}/interest`).then(res => setInterest(res.data)).catch(console.error);
  };

  useEffect(() => { fetchLoanData(); }, [id]);

  if (!loan || !interest) return <div className="text-gold-primary p-8">Loading...</div>;

  const handleTxnSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/gold-loans/${id}/transaction`, { ...txnData, type: modal.type, amount: Number(txnData.amount) });
      setModal({ show: false, type: '' });
      setTxnData({ amount: '', note: '' });
      fetchLoanData();
    } catch (err) {
      alert(err.response?.data?.error || 'Transaction failed');
    }
  };

  const handleClose = async () => {
    if(!window.confirm('Are you sure you want to close this loan? The gold has been returned?')) return;
    try {
      await api.put(`/gold-loans/${id}/close`);
      fetchLoanData();
    } catch (err) {
      alert('Failed to close loan');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in">
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <button onClick={() => navigate('/gold-loans')} className="p-2 bg-bg-elevated rounded-full hover:bg-gold-primary/20 text-gold-primary transition-colors">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-2xl font-display font-bold text-text-primary">Loan #{loan.loanNo}</h1>
          <span className={`px-3 py-1 rounded-full text-xs font-bold border ${loan.status === 'active' ? 'bg-success/10 text-success border-success/30' : loan.status === 'overdue' ? 'bg-danger/10 text-danger border-danger/30' : 'bg-bg-dark text-text-secondary border-border-gold'}`}>
            {loan.status.toUpperCase()}
          </span>
        </div>
        <button onClick={() => generateLoanPDF(loan, user, interest)} className="btn-secondary flex items-center space-x-2">
          <Printer size={18} /> <span>Export PDF</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Col - Info */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-card">
            <h2 className="text-lg font-bold text-gold-primary border-b border-border-gold/50 pb-2 mb-4">Customer Info</h2>
            <p className="font-medium text-lg text-text-primary mb-1">{loan.customer?.name}</p>
            <p className="text-text-secondary mb-1">📱 {loan.customer?.mobileNo}</p>
            <p className="text-text-secondary text-sm">📍 {loan.customer?.address}</p>
          </div>

          <div className="glass-card">
            <h2 className="text-lg font-bold text-gold-primary border-b border-border-gold/50 pb-2 mb-4">Gold Details</h2>
            <p className="font-medium text-text-primary mb-2">{loan.goldDescription}</p>
            <div className="flex justify-between text-sm text-text-secondary">
              <p>Weight: <span className="font-medium text-text-primary">{loan.weightGrams}g</span></p>
              <p>Purity: <span className="font-medium text-text-primary">{loan.purity}</span></p>
            </div>
          </div>
          
          <div className="glass-card">
            <h2 className="text-lg font-bold text-gold-primary border-b border-border-gold/50 pb-2 mb-4">Loan Terms</h2>
            <div className="space-y-2 text-sm text-text-secondary">
              <div className="flex justify-between">
                <span>Principal Amount:</span>
                <span className="font-mono font-medium text-text-primary">₹ {loan.principalAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Interest Rate:</span>
                <span className="font-mono text-text-primary">{loan.rateOfInterest}% per month</span>
              </div>
              <div className="flex justify-between">
                <span>Start Date:</span>
                <span>{new Date(loan.startDate).toLocaleDateString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col - Interest & Txns */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-card bg-gradient-to-br from-bg-card to-gold-primary/5 border-gold-primary/30">
            <h2 className="text-lg font-bold text-gold-light border-b border-gold-primary/20 pb-2 mb-4">Live Interest Dashboard</h2>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-bg-elevated p-4 rounded-lg border border-border-gold">
                <div className="flex items-center space-x-2 text-text-secondary mb-1"><Clock size={16}/> <span>Time Elapsed</span></div>
                <div className="text-xl font-mono text-text-primary">{interest.diffDays} Days</div>
                <div className="text-sm text-text-secondary">{interest.diffMonths} Months</div>
              </div>
              <div className="bg-bg-elevated p-4 rounded-lg border border-border-gold">
                <div className="flex items-center space-x-2 text-text-secondary mb-1"><CalendarDays size={16}/> <span>Accrued Interest</span></div>
                <div className="text-xl font-mono text-warning">₹ {interest.interestAccrued.toLocaleString('en-IN')}</div>
              </div>
            </div>

            <div className="flex justify-between items-end border-t border-border-gold/50 pt-4 mb-6">
              <div>
                <p className="text-text-secondary mb-1">Current Principal Balance</p>
                <p className="text-2xl font-mono text-text-primary">₹ {loan.currentBalance.toLocaleString('en-IN')}</p>
              </div>
              <div className="text-right">
                <p className="text-text-secondary mb-1">TOTAL DUE</p>
                <p className="text-4xl font-mono font-bold text-danger">₹ {interest.totalDue.toLocaleString('en-IN')}</p>
              </div>
            </div>

            {loan.status !== 'closed' && (
              <div className="flex flex-col sm:flex-row gap-3">
                <button onClick={() => setModal({show: true, type: 'credit'})} className="flex-1 btn-primary !from-success !to-green-400 py-2">
                  Add Payment (Credit)
                </button>
                <button onClick={() => setModal({show: true, type: 'debit'})} className="flex-1 btn-secondary border-danger text-danger hover:bg-danger/10 py-2">
                  Give More Cash (Debit)
                </button>
                <button onClick={handleClose} className="w-auto px-4 py-2 text-sm text-text-secondary hover:text-white bg-bg-dark rounded-lg flex items-center justify-center space-x-2 border border-border-gold hover:border-text-primary transition-all">
                  <CheckCircle2 size={16} /> <span>Close Loan</span>
                </button>
              </div>
            )}
          </div>

          <div className="glass-card">
            <h2 className="text-lg font-bold text-gold-primary border-b border-border-gold/50 pb-2 mb-4">Transaction History</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-text-secondary text-sm border-b border-border-gold/30">
                    <th className="pb-2">Date</th>
                    <th className="pb-2">Type</th>
                    <th className="pb-2 text-right">Amount (₹)</th>
                    <th className="pb-2 text-right">Balance After (₹)</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {loan.transactions.map((t, i) => (
                    <tr key={i} className="border-b border-border-gold/10 hover:bg-bg-elevated transition-colors">
                      <td className="py-3 text-text-secondary">{new Date(t.date).toLocaleDateString('en-IN')}</td>
                      <td className="py-3">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${t.type === 'disbursed' ? 'bg-blue-500/20 text-blue-400' : t.type === 'credit' ? 'bg-success/20 text-success' : 'bg-warning/20 text-warning'}`}>
                          {t.type.toUpperCase()}
                        </span>
                      </td>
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
            <h2 className={`text-xl font-display font-bold mb-4 ${modal.type === 'credit' ? 'text-success' : 'text-warning'}`}>
              {modal.type === 'credit' ? 'Customer Paid (Credit)' : 'Give More Cash (Debit)'}
            </h2>
            <form onSubmit={handleTxnSubmit} className="space-y-4">
              <div>
                <label className="label-text">Amount (₹)</label>
                <input type="number" className="input-field" value={txnData.amount} onChange={e => setTxnData({...txnData, amount: e.target.value})} required min="1" max={modal.type === 'credit' ? loan.currentBalance + interest.interestAccrued : undefined} />
              </div>
              <div>
                <label className="label-text">Note (Optional)</label>
                <input type="text" className="input-field" value={txnData.note} onChange={e => setTxnData({...txnData, note: e.target.value})} />
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={() => setModal({show: false, type: ''})} className="btn-secondary">Cancel</button>
                <button type="submit" className={`btn-primary ${modal.type === 'credit' ? '!from-success !to-green-400' : '!from-warning !to-yellow-400'}`}>Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GoldLoanDetail;
