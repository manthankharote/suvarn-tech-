import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import useAuth from '../hooks/useAuth';
import LangSwitcher from './LangSwitcher';

const Layout = () => {
  const { user, loading } = useAuth();

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-bg-dark text-gold-primary">Loading...</div>;
  if (!user) return <Navigate to="/login" />;

  return (
    <div className="flex min-h-screen bg-bg-dark text-text-primary">
      <Sidebar />
      <div className="flex-1 ml-64 p-8 overflow-y-auto">
        <div className="flex justify-end mb-6">
          <LangSwitcher />
        </div>
        <Outlet />
      </div>
    </div>
  );
};

export default Layout;
