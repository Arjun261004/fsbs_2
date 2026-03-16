import TopNav from './TopNav';
import FloatingDock from '../ui/FloatingDock';
import './DashboardLayout.css';

export default function DashboardLayout({ children }) {
  return (
    <div className="dashboard-layout">
      <TopNav />
      <main className="dashboard-main">
        {children}
      </main>
      <FloatingDock />
    </div>
  );
}
