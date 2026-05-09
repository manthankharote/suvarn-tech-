import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { generateBillPDF } from '../../utils/pdfGenerator';
import useAuth from '../../hooks/useAuth';
import { Printer, ArrowLeft } from 'lucide-react';

const BillDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [bill, setBill] = useState(null);

  useEffect(() => {
    api.get(`/bills/${id}`).then(res => setBill(res.data)).catch(console.error);
  }, [id]);

  if (!bill) return <div className="text-gold-primary">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in">
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <button onClick={() => navigate('/bills')} className="p-2 bg-bg-elevated rounded-full hover:bg-gold-primary/20 text-gold-primary transition-colors">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-2xl font-display font-bold text-text-primary">Bill #{bill.billNo}</h1>
        </div>
        <button onClick={() => generateBillPDF(bill, user)} className="btn-primary flex items-center space-x-2">
          <Printer size={18} /> <span>Print / Export PDF</span>
        </button>
      </div>

      <div className="glass-card p-10 bg-white text-black relative mx-auto" id="bill-print-area" style={{ maxWidth: '800px', minHeight: '600px' }}>
        <div className="text-center border-b-2 border-black pb-4 mb-6">
          <h1 className="text-4xl font-display font-bold text-black">{user?.shopName || 'Suvarna Jewellers'}</h1>
          <p className="text-sm mt-1">{user?.shopAddress}</p>
          <p className="text-sm">Ph: {user?.shopPhone} {user?.gstNo && `| GST: ${user.gstNo}`}</p>
        </div>
        
        <div className="flex justify-between mb-8 text-sm border-b border-gray-300 pb-4">
          <div>
            <p><strong>Customer:</strong> {bill.customer?.name || bill.walkInName || 'Walk-in'}</p>
            <p><strong>Mobile:</strong> {bill.customer?.mobileNo || bill.walkInMobile}</p>
            <p><strong>Address:</strong> {bill.customer?.address || bill.walkInAddress}</p>
          </div>
          <div className="text-right">
            <p><strong>Bill No:</strong> {bill.billNo}</p>
            <p><strong>Date:</strong> {new Date(bill.createdAt).toLocaleDateString('en-IN')}</p>
            <p><strong>Payment:</strong> <span className="uppercase">{bill.paymentMode}</span></p>
          </div>
        </div>

        <table className="w-full text-left border-collapse mb-8 text-sm">
          <thead>
            <tr className="border-b-2 border-gray-400">
              <th className="py-2">Sr</th>
              <th className="py-2">Vastu (Item)</th>
              <th className="py-2">Vajan(g)</th>
              <th className="py-2">Bhav(₹)</th>
              <th className="py-2">Majuri(₹)</th>
              <th className="py-2 text-right">Total(₹)</th>
            </tr>
          </thead>
          <tbody>
            {bill.items.map((item, i) => (
              <tr key={item._id} className="border-b border-gray-200">
                <td className="py-2">{i + 1}</td>
                <td className="py-2 font-medium">{item.vastuName}</td>
                <td className="py-2">{item.vajan}</td>
                <td className="py-2">{item.bhav}</td>
                <td className="py-2">{item.majuri}</td>
                <td className="py-2 text-right">{item.itemTotal.toLocaleString('en-IN')}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end border-t-2 border-black pt-4">
          <div className="w-64 space-y-2 text-sm">
            <div className="flex justify-between"><span>Grand Total:</span> <span>₹ {bill.grandTotal.toLocaleString('en-IN')}</span></div>
            <div className="flex justify-between"><span>GST ({bill.gstPercent}%):</span> <span>₹ {bill.gstAmount.toLocaleString('en-IN')}</span></div>
            <div className="flex justify-between font-bold text-lg pt-2 border-t border-gray-400">
              <span>FINAL AMOUNT:</span> <span>₹ {bill.finalAmount.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        <div className="absolute bottom-10 left-0 w-full text-center text-sm font-medium">
          Thank you for your visit!
        </div>
      </div>
    </div>
  );
};

export default BillDetail;
