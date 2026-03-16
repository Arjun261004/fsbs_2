import { useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Calendar,
  BookOpen,
  Users,
  Clock,
  CheckCircle,
  BarChart3,
  UserCog,
  HelpCircle,
  Settings,
  LogOut,
} from 'lucide-react';
import './FloatingDock.css';

const NAV_ITEMS = {
  student: [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: Calendar, label: 'Book Slot', path: '/book-slot' },
    { icon: BookOpen, label: 'My Bookings', path: '/my-bookings' },
    { icon: Users, label: 'Faculty', path: '/faculty-directory' },
    { icon: HelpCircle, label: 'Help', path: '/help' },
    { icon: Settings, label: 'Settings', path: '/settings' },
  ],
  faculty: [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: Clock, label: 'Availability', path: '/manage-availability' },
    { icon: CheckCircle, label: 'Requests', path: '/approve-requests' },
    { icon: BookOpen, label: 'Bookings', path: '/my-bookings' },
    { icon: HelpCircle, label: 'Help', path: '/help' },
    { icon: Settings, label: 'Settings', path: '/settings' },
  ],
  admin: [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: BarChart3, label: 'Analytics', path: '/analytics' },
    { icon: UserCog, label: 'Users', path: '/manage-users' },
    { icon: BookOpen, label: 'Bookings', path: '/my-bookings' },
    { icon: HelpCircle, label: 'Help', path: '/help' },
    { icon: Settings, label: 'Settings', path: '/settings' },
  ],
};

export default function FloatingDock() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const dockRef = useRef(null);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [mouseX, setMouseX] = useState(null);

  if (!user) return null;

  const items = NAV_ITEMS[user.role] || NAV_ITEMS.student;

  const handleMouseMove = (e) => {
    if (!dockRef.current) return;
    const rect = dockRef.current.getBoundingClientRect();
    setMouseX(e.clientX - rect.left);
  };

  const handleMouseLeave = () => {
    setMouseX(null);
    setHoveredIdx(null);
  };

  const getScale = (idx) => {
    if (mouseX === null || !dockRef.current) return 1;
    const items = dockRef.current.children;
    if (!items[idx]) return 1;
    const itemRect = items[idx].getBoundingClientRect();
    const dockRect = dockRef.current.getBoundingClientRect();
    const itemCenter = itemRect.left + itemRect.width / 2 - dockRect.left;
    const dist = Math.abs(mouseX - itemCenter);
    const maxDist = 120;
    if (dist > maxDist) return 1;
    const scale = 1 + 0.5 * (1 - dist / maxDist);
    return scale;
  };

  return (
    <div className="floating-dock-wrap">
      <div
        className="floating-dock"
        ref={dockRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        {items.map((item, idx) => {
          const isActive = location.pathname === item.path;
          const scale = getScale(idx);
          const Icon = item.icon;

          return (
            <button
              key={item.path}
              className={`dock-item ${isActive ? 'dock-active' : ''}`}
              onClick={() => navigate(item.path)}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              style={{ transform: `scale(${scale})` }}
              title={item.label}
            >
              <Icon size={22} strokeWidth={1.8} />
              {hoveredIdx === idx && (
                <span className="dock-tooltip">{item.label}</span>
              )}
              {isActive && <span className="dock-active-dot" />}
            </button>
          );
        })}

        <div className="dock-divider" />

        <button
          className="dock-item dock-logout"
          onClick={() => { logout(); navigate('/'); }}
          onMouseEnter={() => setHoveredIdx('logout')}
          onMouseLeave={() => setHoveredIdx(null)}
          style={{ transform: `scale(${mouseX !== null ? 1 : 1})` }}
          title="Logout"
        >
          <LogOut size={20} strokeWidth={1.8} />
          {hoveredIdx === 'logout' && (
            <span className="dock-tooltip">Logout</span>
          )}
        </button>
      </div>
    </div>
  );
}
