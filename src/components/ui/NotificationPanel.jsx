import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { Bell, CheckCheck, BookOpen, X as XIcon, CheckCircle, XCircle, Clock, Trash2 } from 'lucide-react';
import './NotificationPanel.css';

export default function NotificationPanel({ onClose }) {
  const { user } = useAuth();
  const { getNotificationsForUser, markAsRead, markAllAsRead } = useNotifications();

  const notifications = getNotificationsForUser(user?.id);

  const getIcon = (type) => {
    switch (type) {
      case 'booking_request': return <Clock size={16} className="notif-icon notif-icon-pending" />;
      case 'approved': return <CheckCircle size={16} className="notif-icon notif-icon-success" />;
      case 'rejected': return <XCircle size={16} className="notif-icon notif-icon-danger" />;
      case 'cancelled': return <Trash2 size={16} className="notif-icon notif-icon-grey" />;
      default: return <Bell size={16} className="notif-icon" />;
    }
  };

  const formatTime = (ts) => {
    const d = new Date(ts);
    const now = new Date();
    const diff = Math.floor((now - d) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return d.toLocaleDateString();
  };

  return (
    <div className="notif-panel glass-card-static animate-scale-in">
      <div className="notif-header">
        <h3>Notifications</h3>
        <div className="notif-header-actions">
          {notifications.length > 0 && (
            <button className="btn btn-ghost btn-sm" onClick={() => markAllAsRead(user?.id)}>
              <CheckCheck size={14} /> Mark all read
            </button>
          )}
        </div>
      </div>
      <div className="notif-list">
        {notifications.length === 0 ? (
          <div className="notif-empty">
            <Bell size={32} />
            <p>No notifications yet</p>
          </div>
        ) : (
          notifications.slice(0, 10).map(n => (
            <div
              key={n.id}
              className={`notif-item ${n.read ? '' : 'notif-unread'}`}
              onClick={() => markAsRead(n.id)}
            >
              {getIcon(n.type)}
              <div className="notif-content">
                <div className="notif-title">{n.title}</div>
                <div className="notif-message">{n.message}</div>
                <div className="notif-time">{formatTime(n.timestamp)}</div>
              </div>
              {!n.read && <div className="notif-unread-dot" />}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
