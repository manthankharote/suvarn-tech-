import React, { createContext, useState, useEffect } from 'react';
import api from '../api/axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('suvarnatech_admin');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('suvarnatech_token');
      if (token) {
        try {
          const { data } = await api.get('/auth/me');
          setUser(data);
          localStorage.setItem('suvarnatech_admin', JSON.stringify(data));
        } catch (error) {
          console.error("Auth check failed", error);
          setUser(null);
          localStorage.removeItem('suvarnatech_token');
          localStorage.removeItem('suvarnatech_admin');
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  const login = (token, adminData) => {
    localStorage.setItem('suvarnatech_token', token);
    localStorage.setItem('suvarnatech_admin', JSON.stringify(adminData));
    setUser(adminData);
  };

  const logout = () => {
    localStorage.removeItem('suvarnatech_token');
    localStorage.removeItem('suvarnatech_admin');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
