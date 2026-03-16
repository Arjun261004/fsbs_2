import { Bell, Search, CalendarDays } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import NotificationPanel from '../ui/NotificationPanel';
import { useState, useRef, useEffect } from 'react';
import './TopNav.css';

export default function TopNav() {
  const { user } = useAuth();
  const { getUnreadCount } = useNotifications();
  const [showNotifs, setShowNotifs] = useState(false);
  const panelRef = useRef(null);
  const unread = getUnreadCount(user?.id);

  useEffect(() => {
    function handleClick(e) {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setShowNotifs(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const getRoleLabel = () => {
    switch (user?.role) {
      case 'student': return 'Student Portal';
      case 'faculty': return 'Faculty Portal';
      case 'admin': return 'Admin Portal';
      default: return '';
    }
  };

  return (
    <header className="topnav glass">
      <div className="topnav-left">
        <div className="topnav-brand" onClick={() => navigate('/')}>
          <div className="topnav-logo-container">
            <div className="topnav-logo-icon">
              <CalendarDays size={22} strokeWidth={2.5} />
            </div>
            <div className="topnav-logo-shimmer" />
          </div>
          <div className="topnav-brand-text">
            <span className="topnav-brand-name">FSBS</span>
            <div className="topnav-brand-badge">
              <span className="topnav-role-dot" />
              <span className="topnav-brand-label">{getRoleLabel()}</span>
            </div>
          </div>
        </div>
      </div>
      <div className="topnav-right">
        <div className="topnav-search glass-surface">
          <Search size={16} />
          <input type="text" placeholder="Search events..." className="topnav-search-input" />
        </div>
        
        <div className="topnav-notif-wrap" ref={panelRef}>
          <button
            className="topnav-icon-btn"
            onClick={() => setShowNotifs(!showNotifs)}
          >
            <Bell size={20} />
            {unread > 0 && <span className="notification-dot">{unread}</span>}
          </button>
          {showNotifs && <NotificationPanel onClose={() => setShowNotifs(false)} />}
        </div>
        <div className="topnav-profile glass-surface">
          <div className="topnav-avatar-wrap">
            <div className="topnav-avatar">{user?.avatar}</div>
            <div className="topnav-status-indicator" />
          </div>
          <div className="topnav-profile-info">
            <span className="topnav-profile-name">{user?.name}</span>
            <span className="topnav-profile-role">{user?.department}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
