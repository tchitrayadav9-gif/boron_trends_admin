import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async () => {
    try {
      const response = await api.get('/auth/me');
      setAdmin(response.data);
      localStorage.setItem('admin_profile', JSON.stringify(response.data));
    } catch (error) {
      console.error('Failed to fetch admin profile:', error);
      setAdmin(null);
      localStorage.removeItem('admin_profile');
      localStorage.removeItem('admin_token');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Check if cached profile exists
    const cachedProfile = localStorage.getItem('admin_profile');
    if (cachedProfile) {
      try {
        setAdmin(JSON.parse(cachedProfile));
      } catch (e) {
        localStorage.removeItem('admin_profile');
      }
    }
    fetchProfile();
  }, []);

  const login = async (email, password, rememberMe) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      const { admin: adminData, token } = response.data;
      
      setAdmin(adminData);
      localStorage.setItem('admin_token', token);
      localStorage.setItem('admin_profile', JSON.stringify(adminData));
      return { success: true };
    } catch (error) {
      console.error('Login error:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Login failed. Please check credentials.' 
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setAdmin(null);
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_profile');
      window.location.href = '/admin/login';
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      await api.patch('/auth/change-password', { currentPassword, newPassword });
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to change password.'
      };
    }
  };

  return (
    <AuthContext.Provider value={{ admin, loading, login, logout, changePassword, refreshProfile: fetchProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
