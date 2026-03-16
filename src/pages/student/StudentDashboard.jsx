import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useBookings } from '../../context/BookingContext';
import { useNotifications } from '../../context/NotificationContext';
import { Link } from 'react-router-dom';
import { Calendar, BookOpen, Clock, ArrowRight, TrendingUp, Users } from 'lucide-react';
import './StudentDashboard.css';
import { MovingBorder } from '../../components/ui/MovingBorder';
import { BentoGrid, BentoGridItem } from '../../components/ui/BentoGrid';
import { HoverEffect } from '../../components/ui/HoverEffect';

export default function StudentDashboard() {
  const { user } = useAuth();
  const { getBookingsForUser, getAvailableSlots } = useBookings();
  const { getNotificationsForUser } = useNotifications();

  const bookings = getBookingsForUser(user.id, 'student');
  const available = getAvailableSlots();
  const notifications = getNotificationsForUser(user.id).slice(0, 5);

  const confirmed = bookings.filter(b => b.status === 'confirmed');
  const pending = bookings.filter(b => b.status === 'pending');
  const upcoming = confirmed.filter(b => new Date(b.date) >= new Date());

  const summaryItems = [
    { 
      title: 'Real-time Availability', 
      description: `${available.length} slots found in your department. Book now to secure your session.`, 
      icon: <Calendar className="text-secondary" size={20} />,
      header: <div className="bento-skeleton" style={{ background: 'rgba(93, 64, 55, 0.05)' }}><TrendingUp className="opacity-20" style={{ color: 'var(--primary)' }} size={64} strokeWidth={1} /></div>,
    },
    { 
      title: 'Active Bookings', 
      description: `You have ${confirmed.length} confirmed meetings.`, 
      icon: <BookOpen style={{ color: 'var(--primary)' }} size={20} />,
      header: <div className="bento-skeleton" style={{ background: 'rgba(121, 85, 72, 0.05)' }}><BookOpen className="opacity-30" style={{ color: 'var(--primary)' }} size={64} strokeWidth={1} /></div>,
    },
    { 
      title: 'Action Required', 
      description: `${pending.length} requests awaiting faculty approval.`, 
      icon: <Clock style={{ color: 'var(--accent)' }} size={20} />,
      header: <div className="bento-skeleton" style={{ background: 'rgba(184, 134, 11, 0.05)' }}><Clock className="opacity-30" style={{ color: 'var(--accent)' }} size={64} strokeWidth={1} /></div>,
    },
    { 
      title: 'Weekly Schedule', 
      description: `${upcoming.length} sessions scheduled this week.`, 
      icon: <TrendingUp style={{ color: 'var(--purple)' }} size={20} />,
      header: <div className="bento-skeleton" style={{ background: 'rgba(121, 85, 72, 0.05)' }}><Calendar className="opacity-30" style={{ color: 'var(--purple)' }} size={64} strokeWidth={1} /></div>,
    },
  ];

  const quickActions = [
    { title: 'Secure a Slot', description: 'Schedule a new formal meeting with any faculty member.', link: '/book-slot', icon: <Calendar size={22} strokeWidth={2.5} /> },
    { title: 'Manage Bookings', description: 'View, reschedule, or cancel your current confirmed sessions.', link: '/my-bookings', icon: <BookOpen size={22} strokeWidth={2.5} /> },
    { title: 'Faculty Directory', description: 'Browse comprehensive faculty profiles and departments.', link: '/faculty-directory', icon: <Users size={22} strokeWidth={2.5} /> },
  ];

  const getStatusClass = (status) => `badge badge-${status}`;

  return (
    <div className="student-dash">
      <div className="dash-header animate-slide-up">
        <div>
          <h1 className="text-h2">Welcome back, {user?.name?.split(' ')[0]}</h1>
          <p className="text-body" style={{ color: 'var(--text-secondary)' }}>
            Here's your booking overview for today
          </p>
        </div>
        <Link to="/book-slot" className="btn btn-primary">
          <Calendar size={16} /> Book a Slot
        </Link>
      </div>

      <div className="dash-bento-section animate-slide-up stagger-1">
        <BentoGrid>
          {summaryItems.map((item, i) => (
            <BentoGridItem
              key={i}
              title={item.title}
              description={item.description}
              header={item.header}
              icon={item.icon}
              className={item.className}
            />
          ))}
        </BentoGrid>
      </div>

      <div className="dash-content-grid">
        <div className="glass-card-static dash-section animate-slide-up stagger-2">
          <div className="dash-section-header">
            <h3>Upcoming Meetings</h3>
            <Link to="/my-bookings" className="btn btn-ghost btn-sm">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <div className="dash-empty">
              <Calendar size={32} />
              <p>No upcoming meetings</p>
              <Link to="/book-slot" className="btn btn-primary btn-sm">Book Now</Link>
            </div>
          ) : (
            <div className="dash-bookings-list">
              {upcoming.slice(0, 4).map(b => {
                const faculty = { name: b.facultyName, avatar: b.facultyAvatar };
                return (
                  <div key={b.id} className="dash-booking-item glass-surface">
                    <div className="dash-booking-avatar">{faculty?.avatar}</div>
                    <div className="dash-booking-info">
                      <div className="dash-booking-name">{faculty?.name}</div>
                      <div className="dash-booking-time">{b.date} • {b.startTime} - {b.endTime}</div>
                    </div>
                    <span className={getStatusClass(b.status)}>{b.status}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="glass-card-static dash-section animate-slide-up stagger-3">
          <div className="dash-section-header">
            <h3>Security & Notifications</h3>
          </div>
          {notifications.length === 0 ? (
            <div className="dash-empty">
              <p>No new notifications</p>
            </div>
          ) : (
            <div className="dash-notif-list">
              {notifications.map(n => (
                <div key={n.id} className={`dash-notif-item ${n.read ? '' : 'unread'}`}>
                  <div className="dash-notif-title">{n.title}</div>
                  <div className="dash-notif-msg">{n.message}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="dash-quick-actions animate-slide-up stagger-4">
        <h3 className="section-title">Quick Actions</h3>
        <HoverEffect items={quickActions} />
      </div>
    </div>
  );
}
