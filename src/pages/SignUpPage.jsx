import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GraduationCap, User, Lock, Mail, ArrowRight, AlertCircle, ChevronDown } from 'lucide-react';
import './SignUpPage.css';

export default function SignUpPage() {
  const [formData, setFormData] = useState({
    name: '',
    userId: '',
    email: '',
    password: '',
    role: 'student'
  });
  const { signup, error: authError, setError: setAuthError, loading } = useAuth();
  const [formError, setFormError] = useState('');
  const navigate = useNavigate();

  // Clear auth errors when component mounts or form changes
  useEffect(() => {
    setAuthError('');
  }, [setAuthError]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (formData.password.length < 6) {
      setFormError('Password must be at least 6 characters long.');
      return;
    }

    const result = await signup(formData);
    
    if (result) {
      navigate('/dashboard');
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="login-page"> {/* Reuse background container */}
      <div className="login-bg-decoration">
        <div className="login-bg-circle c1" />
        <div className="login-bg-circle c2" />
        <div className="login-bg-circle c3" />
      </div>
      
      <div className="login-card signup-card animate-scale-in">
        <div className="login-header">
          <Link to="/" className="logo-premium" style={{ marginBottom: '1.5rem', justifyContent: 'center' }}>
            <div className="logo-mark">
              <GraduationCap size={24} strokeWidth={2.5} />
            </div>
            <div className="logo-type">FSBS<span className="accent">.</span></div>
          </Link>
          <h1>Create Account</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Join the Faculty Slot Booking System</p>
        </div>

        {(formError || authError) && (
          <div className="login-error animate-slide-up">
            <AlertCircle size={16} />
            {formError || authError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <div className="login-input-wrap">
              <User size={16} className="login-input-icon" />
              <input
                type="text"
                name="name"
                className="form-input login-input"
                placeholder="Enter your name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">User ID / Register No.</label>
            <div className="login-input-wrap">
              < GraduationCap size={16} className="login-input-icon" />
              <input
                type="text"
                name="userId"
                className="form-input login-input"
                placeholder="Enter your ID"
                value={formData.userId}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div className="login-input-wrap">
              <Mail size={16} className="login-input-icon" />
              <input
                type="email"
                name="email"
                className="form-input login-input"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Role</label>
            <div className="login-input-wrap">
              <select 
                name="role" 
                className="form-input login-input role-select" 
                value={formData.role} 
                onChange={handleChange}
              >
                <option value="student">Student</option>
                <option value="faculty">Faculty Member</option>
              </select>
              <ChevronDown size={16} className="role-select-icon" />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="login-input-wrap">
              <Lock size={16} className="login-input-icon" />
              <input
                type="password"
                name="password"
                className="form-input login-input"
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg login-btn" disabled={loading}>
            {loading ? (
              <span className="login-spinner" />
            ) : (
              <>Register Now <ArrowRight size={18} /></>
            )}
          </button>
        </form>

        <p className="login-footer-text">
          Already have an account? <Link to="/login">Sign In</Link>
        </p>
      </div>
    </div>
  );
}
