import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { API_BASE_URL } from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const timeoutRef = useRef(null);

  const resetSessionTimer = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (user) {
      timeoutRef.current = setTimeout(() => {
        setUser(null);
      }, 30 * 60 * 1000); // 30 minutes
    }
  }, [user]);

  // Load user from localStorage on start
  useEffect(() => {
    const storedUser = localStorage.getItem('fsbs_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  useEffect(() => {
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    events.forEach(e => window.addEventListener(e, resetSessionTimer));
    return () => {
      events.forEach(e => window.removeEventListener(e, resetSessionTimer));
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [resetSessionTimer]);

  const login = useCallback(async (userId, password) => {
    setLoading(true);
    setError('');
    
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, password })
      });
      
      const data = await res.json();
      
      if (res.ok) {
        setUser(data);
        localStorage.setItem('fsbs_user', JSON.stringify(data));
        setLoading(false);
        resetSessionTimer();
        return data;
      } else {
        setError(data.error || 'Invalid User ID or Password. Please try again.');
        setLoading(false);
        return null;
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred during login. Please ensure the backend is running.');
      setLoading(false);
      return null;
    }
  }, [resetSessionTimer]);

  const signup = useCallback(async (userData) => {
    setLoading(true);
    setError('');
    
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });
      
      const data = await res.json();
      
      if (res.ok) {
        setUser(data);
        localStorage.setItem('fsbs_user', JSON.stringify(data));
        setLoading(false);
        resetSessionTimer();
        return data;
      } else {
        setError(data.error || 'Failed to create account. Please try again.');
        setLoading(false);
        return null;
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred during signup. Please ensure the backend is running.');
      setLoading(false);
      return null;
    }
  }, [resetSessionTimer]);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('fsbs_user');
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, loading, error, setError }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
