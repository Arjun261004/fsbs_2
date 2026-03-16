import { useBookings } from '../../context/BookingContext';
import { Users, Calendar, BarChart3, Settings, BookOpen, Clock, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../utils/api';
import '../student/StudentDashboard.css';
import './AdminDashboard.css';
import { BentoGrid, BentoGridItem } from '../../components/ui/BentoGrid';
import { MovingBorder } from '../../components/ui/MovingBorder';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [adminUsers, setAdminUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const [statsRes, usersRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/stats/dashboard`),
          fetch(`${API_BASE_URL}/api/users`)
        ]);
        const statsData = await statsRes.json();
        const usersData = await usersRes.json();
        
        setStats(statsData);
        setAdminUsers(usersData);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching admin data:', error);
        setLoading(false);
      }
    };
    fetchAdminData();
  }, []);

  if (loading || !stats) {
    return <div className="loading-state">Loading dashboard...</div>;
  }

  const { totalUsers, totalFaculty, totalBookings, pendingBookings } = stats;

  // System configuration mock for visual purposes
  const systemConfig = {
    maxBookingsPerWeek: 3,
    maxBookingsPerFacultyPerDay: 5,
    sessionTimeoutMinutes: 30,
    workingHours: { start: '09:00 AM', end: '05:00 PM' },
    slotDurationMinutes: 30
  };
  const departments = [...new Set(adminUsers.filter(u => u.role === 'faculty').map(u => u.department))];

  const summaryCards = [
    { 
      label: 'Total Users', 
      value: totalUsers, 
      icon: <Users size={20} />, 
      color: 'var(--primary)', 
      bg: 'rgba(93, 64, 55, 0.05)',
      header: <div className="bento-skeleton"><Users size={48} className="opacity-20" style={{ color: 'var(--primary)' }} /></div>
    },
    { 
      label: 'Faculty Members', 
      value: totalFaculty, 
      icon: <Shield size={20} />, 
      color: 'var(--primary)', 
      bg: 'rgba(93, 64, 55, 0.05)',
      header: <div className="bento-skeleton"><Shield size={48} className="opacity-20" style={{ color: 'var(--primary)' }} /></div>
    },
    { 
      label: 'Total Bookings', 
      value: totalBookings, 
      icon: <BookOpen size={20} />, 
      color: 'var(--primary)', 
      bg: 'rgba(93, 64, 55, 0.05)',
      header: <div className="bento-skeleton"><BookOpen size={48} className="opacity-20" style={{ color: 'var(--primary)' }} /></div>
    },
    { 
      label: 'Pending', 
      value: pendingBookings, 
      icon: <Clock size={20} />, 
      color: 'var(--primary)', 
      bg: 'rgba(93, 64, 55, 0.05)',
      header: <div className="bento-skeleton"><Clock size={48} className="opacity-20" style={{ color: 'var(--primary)' }} /></div>
    },
  ];

  return (
    <div className="student-dash">
      <div className="dash-header animate-slide-up">
        <div>
          <h1 className="text-h2">Admin Dashboard</h1>
          <p className="text-body" style={{ color: 'var(--text-secondary)' }}>
            System overview and management
          </p>
        </div>
        <Link to="/analytics" className="btn btn-primary">
          <BarChart3 size={16} /> View Analytics
        </Link>
      </div>

      <div className="dash-bento-section animate-slide-up stagger-1">
        <BentoGrid>
          {summaryCards.map((card, i) => (
            <BentoGridItem
              key={i}
              title={card.label}
              description={`${card.value} items in system`}
              header={card.header}
              icon={card.icon}
            />
          ))}
        </BentoGrid>
      </div>

      <div className="dash-content-grid">
        {/* User Management */}
        <div className="glass-card-static dash-section animate-slide-up stagger-2">
          <div className="dash-section-header">
            <h3>User Management</h3>
            <Link to="/manage-users" className="btn btn-ghost btn-sm">Manage →</Link>
          </div>
          <div className="admin-user-list">
            {adminUsers.slice(0, 5).map(u => (
              <div key={u.id} className="admin-user-row glass-surface">
                <div className="dash-booking-avatar">{u.avatar}</div>
                <div className="dash-booking-info">
                  <div className="dash-booking-name">{u.name}</div>
                  <div className="dash-booking-time" style={{ textTransform: 'capitalize' }}>{u.role} • {u.department}</div>
                </div>
                <span className={`badge badge-${u.status === 'active' ? 'available' : 'cancelled'}`}>
                  {u.status || 'active'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* System Configuration */}
        <div className="glass-card-static dash-section animate-slide-up stagger-3">
          <div className="dash-section-header">
            <h3>System Configuration</h3>
          </div>
          <div className="admin-config-list">
            <div className="config-item">
              <span className="config-label">Max Bookings/Week</span>
              <span className="config-value">{systemConfig.maxBookingsPerWeek}</span>
            </div>
            <div className="config-item">
              <span className="config-label">Max per Faculty/Day</span>
              <span className="config-value">{systemConfig.maxBookingsPerFacultyPerDay}</span>
            </div>
            <div className="config-item">
              <span className="config-label">Session Timeout</span>
              <span className="config-value">{systemConfig.sessionTimeoutMinutes} min</span>
            </div>
            <div className="config-item">
              <span className="config-label">Working Hours</span>
              <span className="config-value">{systemConfig.workingHours.start} - {systemConfig.workingHours.end}</span>
            </div>
            <div className="config-item">
              <span className="config-label">Slot Duration</span>
              <span className="config-value">{systemConfig.slotDurationMinutes} min</span>
            </div>
            <div className="config-item">
              <span className="config-label">Departments</span>
              <span className="config-value">{departments.length}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
