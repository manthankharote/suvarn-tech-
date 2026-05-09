import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../api/axios';

const Setup = () => {
  const [formData, setFormData] = useState({
    shopName: 'Suvarna Jewellers',
    username: '',
    password: '',
    confirmPassword: '',
    shopAddress: '',
    shopPhone: '',
    gstNo: ''
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    api.get('/auth/check-setup').then(res => {
      if (!res.data.setup) navigate('/login');
    }).catch(console.error);
  }, [navigate]);

  const handleChange = (e) => {
    setFormData({...formData, [e.target.name]: e.target.value});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      return setError('Passwords do not match');
    }
    try {
      await api.post('/auth/setup', formData);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.error || 'Setup failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 relative overflow-hidden">
      <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] bg-gold-primary/20 blur-[120px] rounded-full pointer-events-none" />
      
      <div className="glass-card w-full max-w-xl relative z-10">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-display font-bold text-gold-light mb-2">Welcome to {t('app.name')}</h1>
          <p className="text-text-secondary">Let's set up your business account</p>
        </div>

        {error && <div className="bg-danger/10 border border-danger/30 text-danger p-3 rounded-lg mb-6">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Shop Name</label>
              <input type="text" name="shopName" className="input-field" value={formData.shopName} onChange={handleChange} required />
            </div>
            <div>
              <label className="label-text">Admin Username</label>
              <input type="text" name="username" className="input-field" value={formData.username} onChange={handleChange} required />
            </div>
            <div>
              <label className="label-text">Password</label>
              <input type="password" name="password" className="input-field" value={formData.password} onChange={handleChange} required />
            </div>
            <div>
              <label className="label-text">Confirm Password</label>
              <input type="password" name="confirmPassword" className="input-field" value={formData.confirmPassword} onChange={handleChange} required />
            </div>
            <div className="md:col-span-2">
              <label className="label-text">Shop Address</label>
              <input type="text" name="shopAddress" className="input-field" value={formData.shopAddress} onChange={handleChange} />
            </div>
            <div>
              <label className="label-text">Shop Phone</label>
              <input type="text" name="shopPhone" className="input-field" value={formData.shopPhone} onChange={handleChange} />
            </div>
            <div>
              <label className="label-text">GST No.</label>
              <input type="text" name="gstNo" className="input-field" value={formData.gstNo} onChange={handleChange} />
            </div>
          </div>
          
          <button type="submit" className="btn-primary w-full mt-6 py-3">
            Complete Setup
          </button>
        </form>
      </div>
    </div>
  );
};

export default Setup;
