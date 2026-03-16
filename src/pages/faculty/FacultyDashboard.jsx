import { useAuth } from '../../context/AuthContext';
import { useBookings } from '../../context/BookingContext';
import { Link } from 'react-router-dom';
import { Calendar, Users, Clock, ArrowRight, CheckCircle } from 'lucide-react';
import '../student/StudentDashboard.css';
import { BentoGrid, BentoGridItem } from '../../components/ui/BentoGrid';
import { MovingBorder } from '../../components/ui/MovingBorder';

export default function FacultyDashboard() {
  const { user } = useAuth();
  const { getSlotsForFaculty, getPendingRequests, getBookingsForUser } = useBookings();

  const slots = getSlotsForFaculty(user.id);
  const pending = getPendingRequests(user.id);
  const bookings = getBookingsForUser(user.id, 'faculty');
  const confirmed = bookings.filter(b => b.status === 'confirmed');
  const today = new Date().toISOString().split('T')[0];
  const todayMeetings = confirmed.filter(b => b.date === today);

  const summaryCards = [
    { 
      label: 'Total Slots', 
      value: slots.length, 
      icon: <Calendar size={20} />, 
      color: 'var(--primary)', 
      bg: 'rgba(93, 64, 55, 0.05)',
      header: <div className="bento-skeleton"><Calendar size={48} className="opacity-20" style={{ color: 'var(--primary)' }} /></div>
    },
    { 
      label: 'Available', 
      value: slots.filter(s => s.status === 'available').length, 
      icon: <CheckCircle size={20} />, 
      color: 'var(--primary)', 
      bg: 'rgba(93, 64, 55, 0.05)',
      header: <div className="bento-skeleton"><CheckCircle size={48} className="opacity-20" style={{ color: 'var(--primary)' }} /></div>
    },
    { 
      label: 'Pending Requests', 
      value: pending.length, 
      icon: <Clock size={20} />, 
      color: 'var(--primary)', 
      bg: 'rgba(93, 64, 55, 0.05)',
      header: <div className="bento-skeleton"><Clock size={48} className="opacity-20" style={{ color: 'var(--primary)' }} /></div>
    },
    { 
      label: 'Today\'s Meetings', 
      value: todayMeetings.length, 
      icon: <Users size={20} />, 
      color: 'var(--primary)', 
      bg: 'rgba(93, 64, 55, 0.05)',
      header: <div className="bento-skeleton"><Users size={48} className="opacity-20" style={{ color: 'var(--primary)' }} /></div>
    },
  ];

  return (
    <div className="student-dash">
      <div className="dash-header animate-slide-up">
        <div>
          <h1 className="text-h2">Welcome, {user.name.split(' ')[0]}!</h1>
          <p className="text-body" style={{ color: 'var(--text-secondary)' }}>
            Manage your availability and booking requests
          </p>
        </div>
        <Link to="/manage-availability" className="btn btn-primary">
          <Calendar size={16} /> Manage Slots
        </Link>
      </div>

      <div className="dash-bento-section animate-slide-up stagger-1">
        <BentoGrid>
          {summaryCards.map((card, i) => (
            <BentoGridItem
              key={i}
              title={card.label}
              description={`${card.value} items currently`}
              header={card.header}
              icon={card.icon}
            />
          ))}
        </BentoGrid>
      </div>

      <div className="dash-content-grid">
        <div className="glass-card-static dash-section animate-slide-up stagger-2">
          <div className="dash-section-header">
            <h3>Pending Requests ({pending.length})</h3>
            <Link to="/approve-requests" className="btn btn-ghost btn-sm">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          {pending.length === 0 ? (
            <div className="dash-empty" style={{ margin: 'auto', padding: '3rem 0' }}>
              <CheckCircle size={32} style={{ color: 'var(--primary)' }} />
              <p style={{ color: 'var(--text-secondary)' }}>All caught up! No pending requests.</p>
            </div>
          ) : (
            <div className="dash-bookings-list">
              {pending.slice(0, 4).map(b => {
                const student = { name: b.studentName, avatar: b.studentAvatar };
                return (
                  <div key={b.id} className="dash-booking-item glass-surface">
                    <div className="dash-booking-avatar">{student?.avatar}</div>
                    <div className="dash-booking-info">
                      <div className="dash-booking-name">{student?.name}</div>
                      <div className="dash-booking-time">{b.date} • {b.startTime} - {b.endTime}</div>
                    </div>
                    <span className="badge badge-pending">pending</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="glass-card-static dash-section animate-slide-up stagger-3">
          <div className="dash-section-header">
            <h3>Quick Actions</h3>
          </div>
          <div className="quick-action-list-vertical">
            <Link to="/manage-availability" className="quick-action glass-card action-row">
              <Calendar size={18} strokeWidth={2.5} />
              <span>Manage Availability</span>
              <ArrowRight size={14} className="action-arrow" />
            </Link>
            <Link to="/approve-requests" className="quick-action glass-card action-row">
              <Clock size={18} strokeWidth={2.5} />
              <span>Approve Requests</span>
              <ArrowRight size={14} className="action-arrow" />
            </Link>
            <Link to="/my-bookings" className="quick-action glass-card action-row">
              <Users size={18} strokeWidth={2.5} />
              <span>View All Bookings</span>
              <ArrowRight size={14} className="action-arrow" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
