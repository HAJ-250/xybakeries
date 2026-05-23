import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

// Set up base Axios URL
axios.defaults.baseURL = 'http://localhost:5000';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('accessToken') || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Set default auth headers if token exists
  if (token) {
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete axios.defaults.headers.common['Authorization'];
  }

  // Load user profile on startup
  useEffect(() => {
    const loadUser = async () => {
      const storedToken = localStorage.getItem('accessToken');
      if (storedToken) {
        try {
          axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
          const res = await axios.get('/api/auth/profile');
          if (res.data.success) {
            setUser(res.data.user);
            setToken(storedToken);
          } else {
            handleLogout();
          }
        } catch (err) {
          console.error('[AuthContext] Failed to load user profile:', err.message);
          handleLogout();
        }
      }
      setLoading(false);
    };

    loadUser();
  }, []);

  const handleLogin = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.post('/api/auth/login', { email, password });
      if (res.data.success) {
        const { accessToken, refreshToken, user: userData } = res.data;
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        setToken(accessToken);
        setUser(userData);
        axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        return userData;
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please check your credentials.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (userData) => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.post('/api/auth/register', userData);
      if (res.data.success) {
        const { accessToken, refreshToken, user: createdUser } = res.data;
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        setToken(accessToken);
        setUser(createdUser);
        axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        return createdUser;
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setToken(null);
    setUser(null);
    delete axios.defaults.headers.common['Authorization'];
  };

  // Add interceptor to handle token refresh on 401
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      async (err) => {
        const originalRequest = err.config;
        if (err.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;
          const rToken = localStorage.getItem('refreshToken');
          if (rToken) {
            try {
              const res = await axios.post('/api/auth/refresh-token', { token: rToken });
              if (res.data.success) {
                const newAccessToken = res.data.accessToken;
                localStorage.setItem('accessToken', newAccessToken);
                setToken(newAccessToken);
                axios.defaults.headers.common['Authorization'] = `Bearer ${newAccessToken}`;
                originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
                return axios(originalRequest);
              }
            } catch (refreshErr) {
              console.warn('[AuthContext] Session expired, logging out user.');
              handleLogout();
            }
          }
        }
        return Promise.reject(err);
      }
    );

    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        error,
        login: handleLogin,
        register: handleRegister,
        logout: handleLogout,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'Admin',
        isSalesManager: user?.role === 'Sales Manager',
        isInventoryManager: user?.role === 'Inventory Manager',
        isDeliveryStaff: user?.role === 'Delivery Staff',
        isCustomer: user?.role === 'Customer'
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
