import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useBookings } from '../../context/BookingContext';
import { Calendar, Plus, Trash2, Clock, AlertCircle, CheckCircle } from 'lucide-react';
import './ManageAvailability.css';

export default function ManageAvailability() {
  const { user } = useAuth();
  const { getSlotsForFaculty, createSlot, deleteSlot } = useBookings();
  const [newDate, setNewDate] = useState('');
  const [newStart, setNewStart] = useState('');
  const [newEnd, setNewEnd] = useState('');
  const [slotType, setSlotType] = useState('regular');
  const [feedback, setFeedback] = useState(null);

  const slots = getSlotsForFaculty(user.id);

  const groupedSlots = {};
  slots.forEach(s => {
    if (!groupedSlots[s.date]) groupedSlots[s.date] = [];
    groupedSlots[s.date].push(s);
  });
  const sortedDates = Object.keys(groupedSlots).sort();

  const handleAdd = () => {
    if (!newDate || !newStart || !newEnd) {
      setFeedback({ type: 'error', msg: 'Please fill in all fields.' });
      return;
    }
    if (newStart >= newEnd) {
      setFeedback({ type: 'error', msg: 'End time must be after start time.' });
      return;
    }
    // Check overlap
    const existing = slots.filter(s => s.date === newDate);
    const overlap = existing.some(s =>
      (newStart >= s.startTime && newStart < s.endTime) ||
      (newEnd > s.startTime && newEnd <= s.endTime)
    );
    if (overlap) {
      setFeedback({ type: 'error', msg: 'This slot overlaps with an existing slot.' });
      return;
    }

    createSlot({
      facultyId: user.id,
      date: newDate,
      startTime: newStart,
      endTime: newEnd,
      type: slotType,
    });
    setFeedback({ type: 'success', msg: 'Slot created successfully!' });
    setNewDate('');
    setNewStart('');
    setNewEnd('');
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleDelete = (slotId) => {
    deleteSlot(slotId);
    setFeedback({ type: 'success', msg: 'Slot deleted.' });
    setTimeout(() => setFeedback(null), 2000);
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'available': return 'Available';
      case 'pending': return 'Pending Request';
      case 'booked': return 'Booked';
      default: return status;
    }
  };

  return (
    <div className="manage-avail">
      <div className="dash-header animate-slide-up">
        <div>
          <h1 className="text-h2">Manage Availability</h1>
          <p className="text-body" style={{ color: 'var(--text-secondary)' }}>
            Create and manage your available meeting slots
          </p>
        </div>
      </div>

      {/* Create Slot Form */}
      <div className="glass-card-static avail-form animate-slide-up stagger-1">
        <h3><Plus size={18} /> Create New Slot</h3>
        {feedback && (
          <div className={`modal-feedback ${feedback.type}`}>
            {feedback.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle size={16} />}
            {feedback.msg}
          </div>
        )}
        <div className="avail-form-grid">
          <div className="form-group">
            <label className="form-label">Date</label>
            <input
              type="date"
              className="form-input"
              value={newDate}
              onChange={e => setNewDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Start Time</label>
            <input
              type="time"
              className="form-input"
              value={newStart}
              onChange={e => setNewStart(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">End Time</label>
            <input
              type="time"
              className="form-input"
              value={newEnd}
              onChange={e => setNewEnd(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Slot Type</label>
            <select className="form-select" value={slotType} onChange={e => setSlotType(e.target.value)}>
              <option value="regular">Regular</option>
              <option value="custom">Custom</option>
              <option value="recurring">Recurring</option>
            </select>
          </div>
        </div>
        <button className="btn btn-primary" onClick={handleAdd}>
          <Plus size={16} /> Add Slot
        </button>
      </div>

      {/* Existing Slots */}
      <div className="avail-slots animate-slide-up stagger-2">
        <h3 style={{ marginBottom: '1rem' }}>Your Slots ({slots.length})</h3>
        {sortedDates.length === 0 ? (
          <div className="glass-card-static dash-empty" style={{ padding: '3rem' }}>
            <Calendar size={40} />
            <p>No slots created yet</p>
          </div>
        ) : (
          sortedDates.map(date => (
            <div key={date} className="avail-day-group">
              <h4 className="avail-day-label">{formatDate(date)}</h4>
              <div className="avail-day-slots">
                {groupedSlots[date].map(s => (
                  <div key={s.id} className="avail-slot-item glass-card">
                    <Clock size={16} />
                    <span className="avail-slot-time">{s.startTime} - {s.endTime}</span>
                    <span className={`badge badge-${s.status}`}>{getStatusLabel(s.status)}</span>
                    <span className="avail-slot-type">{s.type}</span>
                    {s.status === 'available' && (
                      <button
                        className="btn btn-danger btn-sm btn-icon"
                        onClick={() => handleDelete(s.id)}
                        title="Delete slot"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
