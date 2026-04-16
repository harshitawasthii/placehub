/**
 * Auth Context — manages user authentication state, login, logout, token storage.
 */
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI, studentsAPI, companiesAPI } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('user');
    const token = localStorage.getItem('accessToken');
    if (stored && token) {
      const userData = JSON.parse(stored);
      setUser(userData);
      loadProfile(userData);
    }
    setLoading(false);
  }, []);

  const loadProfile = async (userData) => {
    try {
      if (userData.role === 'student') {
        const { data } = await studentsAPI.getAll({ search: '' });
        // Find by user_id
        const student = data.students?.find(s => s.user_id === userData.id);
        if (student) setProfile(student);
      } else if (userData.role === 'company') {
        const { data } = await companiesAPI.getAll();
        const company = data.companies?.find(c => c.user_id === userData.id);
        if (company) setProfile(company);
      }
    } catch (err) {
      console.error('Failed to load profile:', err);
    }
  };

  const login = useCallback(async (email, password) => {
    const { data } = await authAPI.login({ email, password });
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
    setProfile(data.profile);
    return data;
  }, []);

  const register = useCallback(async (formData) => {
    const { data } = await authAPI.register(formData);
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
    return data;
  }, []);

  const logout = useCallback(async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      await authAPI.logout({ refreshToken });
    } catch (e) { /* ignore */ }
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    setUser(null);
    setProfile(null);
  }, []);

  const value = {
    user,
    profile,
    setProfile,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    isStudent: user?.role === 'student',
    isCompany: user?.role === 'company',
    isAdmin: user?.role === 'admin',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
