import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GraduationCap, User, Lock, ArrowRight, AlertCircle } from 'lucide-react';
import './LoginPage.css';

export default function LoginPage() {
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const { login, loading, error } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const user = await login(userId, password);
    if (user) {
      navigate('/dashboard');
    }
  };

  const demoAccounts = [
    { id: 'STU001', pass: 'student123', role: 'Student' },
    { id: 'FAC001', pass: 'faculty123', role: 'Faculty' },
    { id: 'ADM001', pass: 'admin123', role: 'Admin' },
  ];

  return (
    <div className="login-page">
      <div className="login-bg-decoration">
        <div className="login-bg-circle c1" />
        <div className="login-bg-circle c2" />
        <div className="login-bg-circle c3" />
      </div>
      <div className="login-card glass-card-static animate-scale-in">
        <div className="login-header">
          <Link to="/" className="logo-premium" style={{ marginBottom: '1.5rem', justifyContent: 'center' }}>
            <div className="logo-mark">
              <GraduationCap size={24} strokeWidth={2.5} />
            </div>
            <div className="logo-type">FSBS<span className="accent">.</span></div>
          </Link>
          <h1>Welcome Back</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Faculty Slot Booking System</p>
        </div>

        {error && (
          <div className="login-error animate-slide-up">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label className="form-label">User ID</label>
            <div className="login-input-wrap">
              <User size={16} className="login-input-icon" />
              <input
                type="text"
                className="form-input login-input"
                placeholder="Enter your User ID"
                value={userId}
                onChange={e => setUserId(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="login-input-wrap">
              <Lock size={16} className="login-input-icon" />
              <input
                type="password"
                className="form-input login-input"
                placeholder="Enter your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>
          </div>
          <button type="submit" className="btn btn-primary btn-lg login-btn" disabled={loading}>
            {loading ? (
              <span className="login-spinner" />
            ) : (
              <>Sign In <ArrowRight size={18} /></>
            )}
          </button>
        </form>

        <div className="login-divider">
          <span>Demo Accounts</span>
        </div>

        <div className="login-demo-accounts">
          {demoAccounts.map(acc => (
            <button
              key={acc.id}
              className="login-demo-btn glass-surface"
              onClick={() => { setUserId(acc.id); setPassword(acc.pass); }}
            >
              <span className="login-demo-role">{acc.role}</span>
              <span className="login-demo-id">{acc.id}</span>
            </button>
          ))}
        </div>

        <p className="login-footer-text">
          Don't have an account? <Link to="/signup">Sign Up</Link>
        </p>
        <p className="login-footer-text" style={{ marginTop: '0.5rem' }}>
          <a href="#">Forgot Password?</a>
        </p>
      </div>
    </div>
  );
}
