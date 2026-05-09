import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Coins, BookOpenText, ReceiptText, Users, PlusCircle, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const StatCard = ({ title, value, icon, subtitle, colorClass }) => (
  <div className="glass-card flex flex-col justify-between h-full hover:scale-[1.02] transition-transform">
    <div className="flex justify-between items-start mb-4">
      <div>
        <p className="text-text-secondary text-sm font-medium">{title}</p>
        <h3 className={`text-2xl font-bold mt-1 font-mono ${colorClass}`}>{value}</h3>
      </div>
      <div className={`p-3 rounded-lg ${colorClass.replace('text-', 'bg-').replace('/10', '')}/10 text-${colorClass.replace('text-', '')}`}>
        {icon}
      </div>
    </div>
    {subtitle && <p className="text-sm text-text-secondary">{subtitle}</p>}
  </div>
);

const Dashboard = () => {
  const { t } = useTranslation();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/dashboard').then(res => setData(res.data)).catch(console.error);
  }, []);

  if (!data) return <div className="text-gold-primary">Loading...</div>;

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-display font-bold text-text-primary">{t('nav.dashboard')}</h1>
          <p className="text-text-secondary mt-1">Overview of your business</p>
        </div>
        <div className="flex space-x-3">
          <Link to="/gold-loans/new" className="btn-primary flex items-center space-x-2 text-sm py-2">
            <PlusCircle size={16} /> <span>New Loan</span>
          </Link>
          <Link to="/bills/new" className="btn-secondary flex items-center space-x-2 text-sm py-2">
            <PlusCircle size={16} /> <span>New Bill</span>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Active Gold Loans" 
          value={`₹ ${data.stats.outstandingLoanAmt.toLocaleString('en-IN')}`}
          subtitle={`${data.stats.activeLoansCount} active accounts`}
          icon={<Coins size={24} />}
          colorClass="text-gold-light"
        />
        <StatCard 
          title="Active Udhar" 
          value={`₹ ${data.stats.outstandingUdharAmt.toLocaleString('en-IN')}`}
          subtitle={`${data.stats.activeUdharsCount} active accounts`}
          icon={<BookOpenText size={24} />}
          colorClass="text-warning"
        />
        <StatCard 
          title="Monthly Revenue" 
          value={`₹ ${data.stats.monthlyRevenue.toLocaleString('en-IN')}`}
          subtitle={`${data.stats.monthlyBillsCount} bills this month`}
          icon={<ReceiptText size={24} />}
          colorClass="text-success"
        />
        <StatCard 
          title="Total Customers" 
          value={data.stats.totalCustomers}
          icon={<Users size={24} />}
          colorClass="text-blue-400"
        />
      </div>

      <div className="glass-card mt-8">
        <h2 className="text-xl font-display font-semibold mb-6 border-b border-border-gold pb-4">Recent Activity</h2>
        <div className="space-y-4">
          {data.recentActivity.length === 0 ? (
            <p className="text-text-secondary">No recent activity found.</p>
          ) : (
            data.recentActivity.map((act, i) => (
              <div key={i} className="flex items-center justify-between p-4 rounded-lg bg-bg-elevated border border-border-gold/50 hover:border-gold-primary/50 transition-colors">
                <div className="flex items-center space-x-4">
                  <div className={`p-2 rounded-full ${act.type === 'Bill' ? 'bg-success/20 text-success' : act.desc.includes('Paid') ? 'bg-success/20 text-success' : 'bg-warning/20 text-warning'}`}>
                    {act.type === 'Bill' ? <ReceiptText size={18} /> : act.desc.includes('Paid') ? <ArrowDownRight size={18} /> : <ArrowUpRight size={18} />}
                  </div>
                  <div>
                    <p className="font-medium text-text-primary">{act.customer}</p>
                    <p className="text-sm text-text-secondary">{act.id} • {act.type}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium text-text-primary">{act.desc}</p>
                  <p className="text-xs text-text-secondary">{new Date(act.date).toLocaleString('en-IN')}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
