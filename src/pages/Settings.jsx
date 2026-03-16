import { useAuth } from '../context/AuthContext';
import { User, Mail, Building, Bell, Lock } from 'lucide-react';
import './Settings.css';

export default function Settings() {
  const { user } = useAuth();

  return (
    <div className="settings-page">
      <div className="dash-header animate-slide-up">
        <div>
          <h1 className="text-h2">Settings</h1>
          <p className="text-body" style={{ color: 'var(--text-secondary)' }}>
            Manage your profile and preferences
          </p>
        </div>
      </div>

      <div className="settings-grid">
        <div className="glass-card-static settings-card animate-slide-up stagger-1">
          <h3>Profile Information</h3>
          <div className="settings-profile">
            <div className="settings-avatar">{user?.avatar}</div>
            <div className="settings-form">
              <div className="form-group">
                <label className="form-label"><User size={14} /> Full Name</label>
                <input className="form-input" value={user?.name} readOnly />
              </div>
              <div className="form-group">
                <label className="form-label"><Mail size={14} /> Email</label>
                <input className="form-input" value={user?.email} readOnly />
              </div>
              <div className="form-group">
                <label className="form-label"><Building size={14} /> Department</label>
                <input className="form-input" value={user?.department} readOnly />
              </div>
              <div className="form-group">
                <label className="form-label">Role</label>
                <input className="form-input" value={user?.role} readOnly style={{ textTransform: 'capitalize' }} />
              </div>
            </div>
          </div>
        </div>

        <div className="glass-card-static settings-card animate-slide-up stagger-2">
          <h3><Bell size={18} /> Notification Preferences</h3>
          <div className="settings-toggles">
            <label className="toggle-row">
              <span>Email notifications</span>
              <input type="checkbox" defaultChecked className="toggle-input" />
            </label>
            <label className="toggle-row">
              <span>Booking confirmations</span>
              <input type="checkbox" defaultChecked className="toggle-input" />
            </label>
            <label className="toggle-row">
              <span>Meeting reminders</span>
              <input type="checkbox" defaultChecked className="toggle-input" />
            </label>
            <label className="toggle-row">
              <span>Daily digest</span>
              <input type="checkbox" className="toggle-input" />
            </label>
          </div>
        </div>

        <div className="glass-card-static settings-card animate-slide-up stagger-3">
          <h3><Lock size={18} /> Security</h3>
          <button className="btn btn-secondary" style={{ marginTop: '0.5rem' }}>
            Change Password
          </button>
          <p className="settings-note">
            Last login: {new Date().toLocaleDateString()} • Session expires after 30 minutes of inactivity
          </p>
        </div>
      </div>
    </div>
  );
}
