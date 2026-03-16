import { Link } from 'react-router-dom';
import { Calendar, Shield, Bell, Users, Clock, BarChart3, ArrowRight, GraduationCap, CheckCircle } from 'lucide-react';
import './LandingPage.css';

const features = [
  { icon: Calendar, title: 'Smart Scheduling', desc: 'Browse faculty availability in real-time and book meeting slots with just a few clicks.' },
  { icon: Shield, title: 'Role-Based Access', desc: 'Dedicated dashboards for students, faculty, and administrators with tailored features.' },
  { icon: Bell, title: 'Instant Notifications', desc: 'Get real-time updates on booking approvals, rejections, and meeting reminders.' },
  { icon: Users, title: 'Faculty Directory', desc: 'Search and filter faculty by department, expertise, and availability.' },
  { icon: Clock, title: 'Availability Management', desc: 'Faculty can easily manage office hours with recurring and custom time slots.' },
  { icon: BarChart3, title: 'Analytics & Reports', desc: 'Comprehensive analytics for admins to track booking trends and faculty engagement.' },
];

const steps = [
  { num: '01', title: 'Login', desc: 'Sign in with your university credentials' },
  { num: '02', title: 'Browse', desc: 'Find available faculty slots' },
  { num: '03', title: 'Book', desc: 'Request a meeting slot' },
  { num: '04', title: 'Meet', desc: 'Attend your confirmed meeting' },
];

export default function LandingPage() {
  return (
    <div className="landing">
      {/* Navbar */}
      <nav className="landing-nav animate-slide-down">
        <Link to="/" className="logo-premium">
          <div className="logo-mark shadow-mocha">
            <GraduationCap size={20} strokeWidth={2.5} />
          </div>
          <div className="logo-type">
            FSBS<span className="accent">.</span>
          </div>
        </Link>
        <div className="landing-nav-auth">
          <Link to="/login" className="btn btn-ghost">Login</Link>
          <Link to="/signup" className="btn btn-primary" style={{ padding: '0.5rem 1.25rem' }}>Sign Up</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="landing-hero">
        <div className="landing-hero-content animate-slide-up">
          <div className="landing-hero-badge">
            <CheckCircle size={14} /> University Booking Platform
          </div>
          <h1 className="landing-hero-title">
            Faculty Slot
            <span className="landing-hero-highlight">Booking System</span>
          </h1>
          <p className="landing-hero-desc">
            Streamline academic meetings with an intelligent scheduling platform.
            Book faculty office hours, track appointments, and manage availability — all in one place.
          </p>
          <div className="landing-hero-actions">
            <Link to="/login" className="btn btn-primary btn-lg">
              Get Started <ArrowRight size={18} />
            </Link>
            <a href="#features" className="btn btn-secondary btn-lg">
              Learn More
            </a>
          </div>
          <div className="landing-hero-stats">
            <div className="landing-stat">
              <span className="landing-stat-value">500+</span>
              <span className="landing-stat-label">Students</span>
            </div>
            <div className="landing-stat-divider" />
            <div className="landing-stat">
              <span className="landing-stat-value">50+</span>
              <span className="landing-stat-label">Faculty</span>
            </div>
            <div className="landing-stat-divider" />
            <div className="landing-stat">
              <span className="landing-stat-value">2000+</span>
              <span className="landing-stat-label">Bookings</span>
            </div>
          </div>
        </div>
        <div className="landing-hero-visual animate-fade-in">
          <div className="landing-hero-card glass-card-static">
            <div className="hero-card-header">
              <div className="hero-card-dot green" />
              <div className="hero-card-dot yellow" />
              <div className="hero-card-dot red" />
            </div>
            <div className="hero-card-body">
              <div className="hero-card-row">
                <Calendar size={16} />
                <span>Today's Schedule</span>
              </div>
              <div className="hero-card-slots">
                <div className="hero-slot available">10:00 - 10:30 • Available</div>
                <div className="hero-slot booked">11:00 - 11:30 • Booked</div>
                <div className="hero-slot available">14:00 - 14:30 • Available</div>
                <div className="hero-slot pending">15:00 - 15:30 • Pending</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="landing-features" id="features">
        <div className="landing-section-header animate-slide-up">
          <h2 className="text-h2">Everything you need for efficient scheduling</h2>
          <p className="text-body" style={{ color: 'var(--text-secondary)', maxWidth: 640, margin: '0.65rem auto 0' }}>
            Powerful features designed to make faculty-student meetings seamless and organized.
          </p>
        </div>
        <div className="landing-features-grid animate-slide-up stagger-1">
          {features.map((f, i) => (
            <div key={i} className={`landing-feature-card glass-card hover-mocha animate-slide-up stagger-${i + 1}`}>
              <div className="landing-feature-icon">
                <f.icon size={22} />
              </div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="landing-steps">
        <div className="landing-section-header animate-slide-up">
          <h2 className="text-h2">How it works</h2>
          <p className="text-body" style={{ color: 'var(--text-secondary)' }}>
            Four simple steps to book your meeting
          </p>
        </div>
        <div className="landing-steps-grid">
          {steps.map((s, i) => (
            <div key={i} className={`landing-step-card glass-card animate-slide-up stagger-${i + 1}`}>
              <span className="landing-step-num">{s.num}</span>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="landing-cta">
        <div className="landing-cta-card glass-card animate-scale-in">
          <h2>Ready to streamline your schedule?</h2>
          <p>Join thousands of students and faculty members already using FSBS.</p>
          <Link to="/signup" className="btn btn-primary btn-lg">
            Get Started Now <ArrowRight size={20} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <div className="landing-footer-brand">
            <GraduationCap size={18} />
            <span>Faculty Slot Booking System</span>
          </div>
          <p>© 2026 University. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
