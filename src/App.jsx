import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import DashboardLayout from './components/layout/DashboardLayout';
import GlassBackground from './components/ui/GlassBackground';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';
import StudentDashboard from './pages/student/StudentDashboard';
import FacultyDirectory from './pages/student/FacultyDirectory';
import BookSlot from './pages/student/BookSlot';
import MyBookings from './pages/student/MyBookings';
import FacultyDashboard from './pages/faculty/FacultyDashboard';
import ManageAvailability from './pages/faculty/ManageAvailability';
import ApproveRequests from './pages/faculty/ApproveRequests';
import AdminDashboard from './pages/admin/AdminDashboard';
import Analytics from './pages/admin/Analytics';
import ManageUsers from './pages/admin/ManageUsers';
import HelpCenter from './pages/HelpCenter';
import Settings from './pages/Settings';

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <DashboardLayout>{children}</DashboardLayout>;
}

function DashboardRouter() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  switch (user.role) {
    case 'faculty': return <FacultyDashboard />;
    case 'admin': return <AdminDashboard />;
    default: return <StudentDashboard />;
  }
}

function PublicRoute({ children }) {
  const { user } = useAuth();
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <GlassBackground />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<PublicRoute><LandingPage /></PublicRoute>} />
        <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/signup" element={<PublicRoute><SignUpPage /></PublicRoute>} />

        {/* Protected Routes */}
        <Route path="/dashboard" element={<ProtectedRoute><DashboardRouter /></ProtectedRoute>} />

        {/* Student Routes */}
        <Route path="/book-slot" element={<ProtectedRoute><BookSlot /></ProtectedRoute>} />
        <Route path="/my-bookings" element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />
        <Route path="/faculty-directory" element={<ProtectedRoute><FacultyDirectory /></ProtectedRoute>} />

        {/* Faculty Routes */}
        <Route path="/manage-availability" element={<ProtectedRoute><ManageAvailability /></ProtectedRoute>} />
        <Route path="/approve-requests" element={<ProtectedRoute><ApproveRequests /></ProtectedRoute>} />

        {/* Admin Routes */}
        <Route path="/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
        <Route path="/manage-users" element={<ProtectedRoute><ManageUsers /></ProtectedRoute>} />

        {/* Shared Routes */}
        <Route path="/help" element={<ProtectedRoute><HelpCenter /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
