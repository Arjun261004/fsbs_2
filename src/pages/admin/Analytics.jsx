import { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../utils/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Clock, Users, Calendar } from 'lucide-react';
import './Analytics.css';

const COLORS = ['#5D4037', '#795548', '#8D6E63', '#A1887F', '#BCAAA4'];

export default function Analytics() {
  const [trendData, setTrendData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/stats/dashboard`);
        const data = await res.json();
        setTrendData(data.monthlyTrend);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  // Use static analytics structure for visual metrics that don't change often
  const analyticsData = {
    bookingsByDay: [
      { day: 'Mon', bookings: 45 },
      { day: 'Tue', bookings: 62 },
      { day: 'Wed', bookings: 58 },
      { day: 'Thu', bookings: 71 },
      { day: 'Fri', bookings: 52 },
      { day: 'Sat', bookings: 12 },
    ],
    bookingsByHour: [
      { hour: '9 AM', count: 18 },
      { hour: '10 AM', count: 32 },
      { hour: '11 AM', count: 45 },
      { hour: '12 PM', count: 12 },
      { hour: '1 PM', count: 28 },
      { hour: '2 PM', count: 38 },
      { hour: '3 PM', count: 25 },
      { hour: '4 PM', count: 15 },
    ],
    departmentStats: [
      { dept: 'Computer Science', bookings: 145 },
      { dept: 'Electronics', bookings: 89 },
      { dept: 'Mechanical', bookings: 56 },
      { dept: 'Civil', bookings: 34 },
    ],
    facultyActivity: [
      { name: 'Dr. Rajesh Kumar', slots: 24, booked: 22, rate: 92 },
      { name: 'Dr. Ananya Singh', slots: 18, booked: 15, rate: 83 },
      { name: 'Dr. Michael Chen', slots: 20, booked: 12, rate: 60 },
      { name: 'Prof. Sarah Lee', slots: 15, booked: 14, rate: 93 },
      { name: 'Dr. James Wilson', slots: 12, booked: 5, rate: 42 },
    ]
  };

  if (loading) return <div className="loading-state">Loading analytics...</div>;
  return (
    <div className="analytics-page">
      <div className="dash-header animate-slide-up">
        <div>
          <h1 className="text-h2">Analytics & Reports</h1>
          <p className="text-body" style={{ color: 'var(--text-secondary)' }}>
            Booking trends, faculty activity, and system insights
          </p>
        </div>
      </div>

      <div className="analytics-grid">
        {/* Monthly Trend */}
        <div className="glass-card-static analytics-card full-width animate-slide-up stagger-1">
          <div className="analytics-card-header">
            <div>
              <h3><TrendingUp size={18} /> Monthly Booking Trend</h3>
              <p>Total bookings across all departments</p>
            </div>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
                <XAxis dataKey="month" stroke="#aeaeb2" fontSize={12} />
                <YAxis stroke="#aeaeb2" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(255,255,255,0.85)',
                    backdropFilter: 'blur(20px)',
                    borderRadius: '14px',
                    border: '1px solid rgba(255,255,255,0.4)',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
                  }}
                />
                <Line type="monotone" dataKey="bookings" stroke="var(--primary)" strokeWidth={2.5} dot={{ r: 4, fill: 'var(--primary)' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bookings by Day */}
        <div className="glass-card-static analytics-card animate-slide-up stagger-2">
          <div className="analytics-card-header">
            <h3><Calendar size={18} /> Bookings by Day</h3>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={analyticsData.bookingsByDay}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
                <XAxis dataKey="day" stroke="#aeaeb2" fontSize={12} />
                <YAxis stroke="#aeaeb2" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(255,255,255,0.9)',
                    borderRadius: '12px',
                    border: '1px solid rgba(255,255,255,0.3)',
                  }}
                />
                <Bar dataKey="bookings" fill="var(--primary)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Peak Hours */}
        <div className="glass-card-static analytics-card animate-slide-up stagger-3">
          <div className="analytics-card-header">
            <h3><Clock size={18} /> Peak Booking Hours</h3>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={analyticsData.bookingsByHour}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
                <XAxis dataKey="hour" stroke="#aeaeb2" fontSize={11} />
                <YAxis stroke="#aeaeb2" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(255,255,255,0.9)',
                    borderRadius: '12px',
                    border: '1px solid rgba(255,255,255,0.3)',
                  }}
                />
                <Bar dataKey="count" fill="var(--primary-light)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Department Stats */}
        <div className="glass-card-static analytics-card animate-slide-up stagger-4">
          <div className="analytics-card-header">
            <h3><Users size={18} /> Department Engagement</h3>
          </div>
          <div className="chart-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={analyticsData.departmentStats}
                  dataKey="bookings"
                  nameKey="dept"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={({ dept, bookings }) => `${dept.split(' ')[0]}: ${bookings}`}
                  labelLine={false}
                  fontSize={11}
                >
                  {analyticsData.departmentStats.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Faculty Activity Table */}
        <div className="glass-card-static analytics-card full-width animate-slide-up stagger-5">
          <div className="analytics-card-header">
            <h3>Faculty Activity</h3>
          </div>
          <div className="analytics-table-wrap">
            <table className="analytics-table">
              <thead>
                <tr>
                  <th>Faculty</th>
                  <th>Total Slots</th>
                  <th>Booked</th>
                  <th>Booking Rate</th>
                </tr>
              </thead>
              <tbody>
                {analyticsData.facultyActivity.map((f, i) => (
                  <tr key={i}>
                    <td className="fat-name">{f.name}</td>
                    <td>{f.slots}</td>
                    <td>{f.booked}</td>
                    <td>
                      <div className="rate-bar-wrap">
                        <div className="rate-bar" style={{ width: `${f.rate}%` }} />
                        <span>{f.rate}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
