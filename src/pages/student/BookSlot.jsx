import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useBookings } from '../../context/BookingContext';
import { Calendar, Clock, User, Filter, AlertCircle, CheckCircle, X } from 'lucide-react';
import './BookSlot.css';

export default function BookSlot() {
  const { user } = useAuth();
  const { getAllFaculty, getSlotsForFaculty, createBooking, getFaculty } = useBookings();
  const [searchParams] = useSearchParams();
  const [selectedFaculty, setSelectedFaculty] = useState(searchParams.get('faculty') || '');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [reason, setReason] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const faculty = getAllFaculty();
  const slots = selectedFaculty ? getSlotsForFaculty(selectedFaculty) : [];

  const groupedSlots = useMemo(() => {
    const groups = {};
    slots.forEach(s => {
      if (!groups[s.date]) groups[s.date] = [];
      groups[s.date].push(s);
    });
    // Sort by date
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [slots]);

  const handleSlotClick = (slot) => {
    if (slot.status !== 'available') return;
    setSelectedSlot(slot);
    setShowModal(true);
    setReason('');
    setFeedback(null);
  };

  const handleBook = () => {
    if (!reason.trim()) {
      setFeedback({ type: 'error', msg: 'Please enter a reason for the meeting.' });
      return;
    }
    const result = createBooking(
      user.id, selectedFaculty, selectedSlot.id,
      selectedSlot.date, selectedSlot.startTime, selectedSlot.endTime, reason
    );
    if (result.success) {
      setFeedback({ type: 'success', msg: 'Booking request submitted successfully!' });
      setTimeout(() => {
        setShowModal(false);
        setFeedback(null);
      }, 1500);
    } else {
      setFeedback({ type: 'error', msg: result.message });
    }
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'available': return 'slot-available';
      case 'pending': return 'slot-pending';
      case 'booked': return 'slot-booked';
      default: return 'slot-unavailable';
    }
  };

  const selectedFacultyData = selectedFaculty ? getFaculty(selectedFaculty) : null;

  return (
    <div className="book-slot">
      <div className="dash-header animate-slide-up">
        <div>
          <h1 className="text-h2">Book a Slot</h1>
          <p className="text-body" style={{ color: 'var(--text-secondary)' }}>
            Browse faculty availability and request a meeting
          </p>
        </div>
      </div>

      <div className="book-filters glass-card-static animate-slide-up stagger-1">
        <div className="book-filter-group">
          <Filter size={16} />
          <select
            className="form-select"
            value={selectedFaculty}
            onChange={e => setSelectedFaculty(e.target.value)}
          >
            <option value="">Select Faculty</option>
            {faculty.map(f => (
              <option key={f.id} value={f.id}>{f.name} — {f.department}</option>
            ))}
          </select>
        </div>
        <div className="slot-legend">
          <span className="legend-item"><span className="legend-dot available" /> Available</span>
          <span className="legend-item"><span className="legend-dot pending" /> Pending</span>
          <span className="legend-item"><span className="legend-dot booked" /> Booked</span>
        </div>
      </div>

      {selectedFacultyData && (
        <div className="book-faculty-info glass-card-static animate-slide-up stagger-2">
          <div className="bfi-avatar">{selectedFacultyData.avatar}</div>
          <div className="bfi-details">
            <h3>{selectedFacultyData.name}</h3>
            <p>{selectedFacultyData.designation} • {selectedFacultyData.department}</p>
            <p className="bfi-room">Office: {selectedFacultyData.officeRoom}</p>
          </div>
        </div>
      )}

      {selectedFaculty && (
        <div className="slots-calendar animate-slide-up stagger-3">
          {groupedSlots.length === 0 ? (
            <div className="glass-card-static dash-empty" style={{ padding: '3rem' }}>
              <Calendar size={40} />
              <p>No slots available for this faculty</p>
            </div>
          ) : (
            groupedSlots.map(([date, daySlots]) => (
              <div key={date} className="day-group">
                <h3 className="day-label">{formatDate(date)}</h3>
                <div className="day-slots">
                  {daySlots.map(slot => (
                    <button
                      key={slot.id}
                      className={`slot-card glass-card ${getStatusColor(slot.status)}`}
                      onClick={() => handleSlotClick(slot)}
                      disabled={slot.status !== 'available'}
                    >
                      <Clock size={16} />
                      <span className="slot-time">{slot.startTime} - {slot.endTime}</span>
                      <span className={`badge badge-${slot.status === 'booked' ? 'booked' : slot.status}`}>
                        {slot.status}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Request Booking</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">
              <div className="modal-slot-info glass-surface">
                <div className="msi-row">
                  <User size={15} />
                  <span>{selectedFacultyData?.name}</span>
                </div>
                <div className="msi-row">
                  <Calendar size={15} />
                  <span>{formatDate(selectedSlot.date)}</span>
                </div>
                <div className="msi-row">
                  <Clock size={15} />
                  <span>{selectedSlot.startTime} - {selectedSlot.endTime}</span>
                </div>
              </div>

              {feedback && (
                <div className={`modal-feedback ${feedback.type}`}>
                  {feedback.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle size={16} />}
                  {feedback.msg}
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Reason for Meeting *</label>
                <textarea
                  className="form-textarea"
                  placeholder="Describe the purpose of your meeting..."
                  value={reason}
                  onChange={e => setReason(e.target.value)}
                  rows={3}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleBook}>
                Submit Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
