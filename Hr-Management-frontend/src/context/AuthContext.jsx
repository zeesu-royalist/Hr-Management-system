import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi, getMockMode, setMockMode } from '../api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [mockMode, setMockModeState] = useState(getMockMode());

  // Verify token on reload
  const loadCurrentUser = async () => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const res = await authApi.getMe();
      setUser(res.data);
      setIsAuthenticated(true);
    } catch (err) {
      console.error('Failed to authenticate with current token:', err);
      // If we failed but are in mock mode, it shouldn't log us out if we had a mock token
      if (getMockMode() && token === 'mock-access-token') {
        setUser(JSON.parse(localStorage.getItem('mock_user')));
        setIsAuthenticated(true);
      } else {
        logout();
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCurrentUser();

    // Listen for connection drops to update mock mode
    const handleMockModeChange = () => {
      setMockModeState(getMockMode());
      // Re-load user to switch to mock data if needed
      loadCurrentUser();
    };

    window.addEventListener('mock-mode-changed', handleMockModeChange);
    return () => {
      window.removeEventListener('mock-mode-changed', handleMockModeChange);
    };
  }, []);

  const login = async (username, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await authApi.login(username, password);
      localStorage.setItem('access_token', res.data.access_token);
      localStorage.setItem('refresh_token', res.data.refresh_token);
      
      const meRes = await authApi.getMe();
      setUser(meRes.data);
      setIsAuthenticated(true);
      return true;
    } catch (err) {
      console.error('Login error:', err);
      const errMsg = err.response?.data?.detail || 'Invalid username or password';
      setError(errMsg);
      throw new Error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    setError(null);
    try {
      await authApi.register(userData);
      return true;
    } catch (err) {
      console.error('Registration error:', err);
      const errMsg = err.response?.data?.detail || 'Failed to register new account';
      setError(errMsg);
      throw new Error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setUser(null);
    setIsAuthenticated(false);
    setError(null);
  };

  const toggleMock = (value) => {
    setMockMode(value);
    setMockModeState(value);
    // Reload data context
    loadCurrentUser();
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      loading,
      error,
      mockMode,
      toggleMock,
      login,
      register,
      logout,
      refreshUser: loadCurrentUser
    }}>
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
