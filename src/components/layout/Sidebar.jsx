import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Calendar, BookOpen, Users, Clock,
  Settings, LogOut, HelpCircle, BarChart3, UserCog,
  CalendarCheck, Menu, X, GraduationCap
} from 'lucide-react';
import { useState } from 'react';
import './Sidebar.css';

const studentMenu = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/book-slot', icon: Calendar, label: 'Book Slot' },
  { to: '/my-bookings', icon: BookOpen, label: 'My Bookings' },
  { to: '/faculty-directory', icon: Users, label: 'Faculty Directory' },
  { to: '/help', icon: HelpCircle, label: 'Help Center' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

const facultyMenu = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/manage-availability', icon: Clock, label: 'Manage Availability' },
  { to: '/approve-requests', icon: CalendarCheck, label: 'Approve Requests' },
  { to: '/my-bookings', icon: BookOpen, label: 'My Bookings' },
  { to: '/help', icon: HelpCircle, label: 'Help Center' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

const adminMenu = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/manage-users', icon: UserCog, label: 'Manage Users' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/help', icon: HelpCircle, label: 'Help Center' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const menu = user?.role === 'admin' ? adminMenu :
               user?.role === 'faculty' ? facultyMenu : studentMenu;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <>
      <button className="sidebar-toggle" onClick={() => setMobileOpen(!mobileOpen)}>
        {mobileOpen ? <X size={22} /> : <Menu size={22} />}
      </button>
      <aside className={`sidebar glass-card-static ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="sidebar-logo-icon">
              <GraduationCap size={24} />
            </div>
            <div>
              <div className="sidebar-brand">FSBS</div>
              <div className="sidebar-subtitle">Slot Booking</div>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Main Menu</div>
          {menu.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">{user?.avatar}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.name}</div>
              <div className="sidebar-user-role">{user?.role}</div>
            </div>
          </div>
          <button className="sidebar-link sidebar-logout" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
      {mobileOpen && <div className="sidebar-backdrop" onClick={() => setMobileOpen(false)} />}
    </>
  );
}
