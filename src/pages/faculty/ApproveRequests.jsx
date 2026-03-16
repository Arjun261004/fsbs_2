import { useAuth } from '../../context/AuthContext';
import { useBookings } from '../../context/BookingContext';
import { CheckCircle, XCircle, Calendar, Clock, User, MessageSquare } from 'lucide-react';
import './ApproveRequests.css';

export default function ApproveRequests() {
  const { user } = useAuth();
  const { getPendingRequests, approveBooking, rejectBooking } = useBookings();

  const pending = getPendingRequests(user.id);

  const formatDate = (dateStr) => {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  return (
    <div className="approve-page">
      <div className="dash-header animate-slide-up">
        <div>
          <h1 className="text-h2">Approve Requests</h1>
          <p className="text-body" style={{ color: 'var(--text-secondary)' }}>
            Review and respond to student booking requests
          </p>
        </div>
      </div>

      {pending.length === 0 ? (
        <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
          <div className="dash-empty animate-slide-up" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: '1rem' }}>
            <CheckCircle size={64} style={{ color: 'var(--primary)', opacity: 0.8 }} />
            <div>
              <h3 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '0.4rem' }}>All caught up!</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>No pending booking requests</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="approve-list animate-slide-up stagger-1">
          {pending.map(b => (
              <div key={b.id} className="approve-card glass-card">
                <div className="approve-card-header">
                  <div className="approve-avatar">{b.studentAvatar || 'ST'}</div>
                  <div className="approve-student-info">
                    <h3>{b.studentName || 'Student'}</h3>
                    <p>Student</p>
                  </div>
                  <span className="badge badge-pending">Pending</span>
                </div>
                <div className="approve-card-body">
                  <div className="approve-detail">
                    <Calendar size={15} />
                    <span>{formatDate(b.date)}</span>
                  </div>
                  <div className="approve-detail">
                    <Clock size={15} />
                    <span>{b.startTime} - {b.endTime}</span>
                  </div>
                  <div className="approve-detail">
                    <MessageSquare size={15} />
                    <span>"{b.reason}"</span>
                  </div>
                </div>
                <div className="approve-card-actions">
                  <button
                    className="btn btn-success"
                    onClick={() => approveBooking(b.id)}
                  >
                    <CheckCircle size={16} /> Approve
                  </button>
                  <button
                    className="btn btn-danger"
                    onClick={() => rejectBooking(b.id)}
                  >
                    <XCircle size={16} /> Reject
                  </button>
                </div>
              </div>
          ))}
        </div>
      )}
    </div>
  );
}
