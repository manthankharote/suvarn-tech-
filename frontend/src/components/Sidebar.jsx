import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LayoutDashboard, Coins, BookOpenText, ReceiptText, Users, LogOut } from 'lucide-react';
import useAuth from '../hooks/useAuth';

const Sidebar = () => {
  const { t } = useTranslation();
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: "/dashboard", icon: <LayoutDashboard size={20} />, label: t('nav.dashboard') },
    { to: "/gold-loans", icon: <Coins size={20} />, label: t('nav.goldLoan') },
    { to: "/udhar", icon: <BookOpenText size={20} />, label: t('nav.udhar') },
    { to: "/bills", icon: <ReceiptText size={20} />, label: t('nav.bill') },
    { to: "/customers", icon: <Users size={20} />, label: t('nav.customers') },
  ];

  return (
    <div className="w-64 h-screen bg-bg-card border-r border-border-gold flex flex-col fixed left-0 top-0">
      <div className="p-6">
        <h1 className="text-2xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-gold-light to-gold-primary">
          {t('app.name')}
        </h1>
        <p className="text-xs text-text-secondary mt-1 tracking-wider">{t('app.tagline')}</p>
      </div>

      <div className="flex-1 px-4 space-y-2 mt-4 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                isActive
                  ? 'bg-gold-primary/10 text-gold-light border border-gold-primary/30'
                  : 'text-text-secondary hover:bg-bg-elevated hover:text-text-primary'
              }`
            }
          >
            {item.icon}
            <span className="font-medium">{item.label}</span>
          </NavLink>
        ))}
      </div>

      <div className="p-4 border-t border-border-gold">
        <div className="flex items-center space-x-3 mb-4 px-2">
          <div className="w-8 h-8 rounded-full bg-gold-primary/20 flex items-center justify-center text-gold-light font-bold">
            {user?.username?.[0]?.toUpperCase() || 'A'}
          </div>
          <div className="truncate">
            <p className="text-sm font-medium text-text-primary truncate">{user?.shopName}</p>
            <p className="text-xs text-text-secondary truncate">{user?.username}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center space-x-3 text-text-secondary hover:text-danger w-full px-4 py-2 transition-colors rounded-lg hover:bg-danger/10"
        >
          <LogOut size={20} />
          <span>{t('nav.logout')}</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
