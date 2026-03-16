import { useState, useMemo } from 'react';
import { useBookings } from '../../context/BookingContext';
import { Search, Filter, Mail, MapPin, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import './FacultyDirectory.css';

export default function FacultyDirectory() {
  const { getAllFaculty, getSlotsForFaculty } = useBookings();
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');

  const faculty = getAllFaculty();
  const departments = [...new Set(faculty.map(f => f.department))];

  const filtered = useMemo(() => {
    return faculty.filter(f => {
      const matchSearch = f.name.toLowerCase().includes(search.toLowerCase()) ||
        f.expertise?.some(e => e.toLowerCase().includes(search.toLowerCase()));
      const matchDept = !deptFilter || f.department === deptFilter;
      return matchSearch && matchDept;
    });
  }, [faculty, search, deptFilter]);

  return (
    <div className="faculty-dir">
      <div className="dash-header animate-slide-up">
        <div>
          <h1 className="text-h2">Faculty Directory</h1>
          <p className="text-body" style={{ color: 'var(--text-secondary)' }}>
            Browse and search faculty members
          </p>
        </div>
      </div>

      <div className="dir-filters glass-card-static animate-slide-up stagger-1">
        <div className="dir-search">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search by name or expertise..."
            className="form-input"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="dir-filter-dept">
          <Filter size={16} />
          <select
            className="form-select"
            value={deptFilter}
            onChange={e => setDeptFilter(e.target.value)}
          >
            <option value="">All Departments</option>
            {departments.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
      </div>

      <div className="dir-grid animate-slide-up stagger-2">
        {filtered.map(f => {
          const slots = getSlotsForFaculty(f.id);
          const availableCount = slots.filter(s => s.status === 'available').length;
          return (
            <div key={f.id} className="dir-card glass-card">
              <div className="dir-card-header">
                <div className="dir-avatar">
                  {f.avatar}
                </div>
                <div className="dir-card-meta">
                  <h3>{f.name}</h3>
                  <p className="dir-designation">{f.designation}</p>
                </div>
              </div>
              <div className="dir-card-body">
                <div className="dir-detail">
                  <MapPin size={14} />
                  <span>{f.department} • {f.officeRoom}</span>
                </div>
                <div className="dir-detail">
                  <Mail size={14} />
                  <span>{f.email}</span>
                </div>
                <div className="dir-expertise">
                  {f.expertise?.map((e, i) => (
                    <span key={i} className="dir-tag">{e}</span>
                  ))}
                </div>
              </div>
              <div className="dir-card-footer">
                <span className="dir-slots-count">
                  <span className={availableCount > 0 ? 'text-green' : 'text-grey'}>
                    {availableCount} slots available
                  </span>
                </span>
                <Link
                  to={`/book-slot?faculty=${f.id}`}
                  className="btn btn-primary btn-sm"
                >
                  <BookOpen size={14} /> View Slots
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
