import { useAuth } from '../../context/AuthContext';
import { useBookings } from '../../context/BookingContext';
import { Calendar, Clock, X } from 'lucide-react';
import './MyBookings.css';

export default function MyBookings() {
  const { user } = useAuth();
  const { getBookingsForUser, cancelBooking } = useBookings();

  const bookings = getBookingsForUser(user.id, user.role);

  const getStatusClass = (status) => `badge badge-${status}`;

  const canCancel = (b) => {
    return (b.status === 'confirmed' || b.status === 'pending') &&
      new Date(b.date + 'T' + b.startTime) > new Date();
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  const sorted = [...bookings].sort((a, b) => {
    const statusOrder = { confirmed: 0, pending: 1, completed: 2, rejected: 3, cancelled: 4 };
    return (statusOrder[a.status] || 5) - (statusOrder[b.status] || 5);
  });

  return (
    <div className="my-bookings">
      <div className="dash-header animate-slide-up">
        <div>
          <h1 className="text-h2">My Bookings</h1>
          <p className="text-body" style={{ color: 'var(--text-secondary)' }}>
            View and manage your meeting bookings
          </p>
        </div>
      </div>

      {sorted.length === 0 ? (
        <div className="glass-card-static dash-empty" style={{ padding: '4rem' }}>
          <Calendar size={48} />
          <p>No bookings yet</p>
        </div>
      ) : (
        <div className="bookings-list animate-slide-up stagger-1">
          {sorted.map(b => {
            const displayName = user.role === 'student' ? b.facultyName : b.studentName;
            const displayAvatar = user.role === 'student' ? b.facultyAvatar : b.studentAvatar;
            
            return (
              <div key={b.id} className="booking-row glass-card">
                <div className="mb-item-avatar glass-surface" style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-light))', color: '#fff' }}>
                  {displayAvatar || 'U'}
                </div>
                <div className="booking-info">
                  <div className="booking-name">{displayName || 'User'}</div>
                  <div className="booking-meta">
                    <span><Calendar size={13} /> {formatDate(b.date)}</span>
                    <span><Clock size={13} /> {b.startTime} - {b.endTime}</span>
                  </div>
                  {b.reason && <div className="booking-reason">"{b.reason}"</div>}
                </div>
                <div className="booking-actions">
                  <span className={getStatusClass(b.status)}>{b.status}</span>
                  {canCancel(b) && (
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => cancelBooking(b.id, user.id)}
                    >
                      <X size={14} /> Cancel
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
