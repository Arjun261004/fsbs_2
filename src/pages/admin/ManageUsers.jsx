import { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../utils/api';
import { UserCog, Search, Shield, Mail } from 'lucide-react';
import './ManageUsers.css';

export default function ManageUsers() {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/users`);
      const data = await res.json();
      setUsers(data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const toggleStatus = async (user) => {
    const newStatus = user.status === 'active' ? 'inactive' : 'active';
    try {
      const res = await fetch(`${API_BASE_URL}/api/users/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        setUsers(users.map(u => u.id === user.id ? { ...u, status: newStatus } : u));
      }
    } catch (error) {
      console.error('Failed to change status', error);
    }
  };

  const filtered = users.filter(u => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.id.toLowerCase().includes(search.toLowerCase());
    const matchRole = !roleFilter || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  return (
    <div className="manage-users">
      <div className="dash-header animate-slide-up">
        <div>
          <h1 className="text-h2">Manage Users</h1>
          <p className="text-body" style={{ color: 'var(--text-secondary)' }}>
            View and manage all system users
          </p>
        </div>
      </div>

      <div className="glass-card-static mu-filters animate-slide-up stagger-1">
        <div className="mu-search">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search by name or ID..."
            className="form-input"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select className="form-select" value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
          <option value="">All Roles</option>
          <option value="student">Students</option>
          <option value="faculty">Faculty</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      <div className="mu-table-wrap glass-card-static animate-slide-up stagger-2">
        <table className="mu-table">
          <thead>
            <tr>
              <th>User</th>
              <th>ID</th>
              <th>Role</th>
              <th>Department</th>
              <th>Email</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(u => (
              <tr key={u.id}>
                <td>
                  <div className="mu-user-cell">
                    <div className="mu-avatar">{u.avatar}</div>
                    <span>{u.name}</span>
                  </div>
                </td>
                <td><code>{u.id}</code></td>
                <td>
                  <span className={`badge badge-${u.role === 'admin' ? 'confirmed' : u.role === 'faculty' ? 'completed' : 'available'}`} style={{ textTransform: 'capitalize' }}>
                    {u.role}
                  </span>
                </td>
                <td>{u.department}</td>
                <td className="mu-email">{u.email}</td>
                <td>
                  <button 
                    onClick={() => toggleStatus(u)}
                    className={`badge badge-${u.status === 'active' ? 'available' : 'cancelled'}`} 
                    style={{ cursor: 'pointer', border: 'none', background: 'transparent' }}
                  >
                    {u.status || 'active'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
