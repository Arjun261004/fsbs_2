import { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, BookOpen, Video, MessageCircle } from 'lucide-react';
import './HelpCenter.css';

const faqData = [
  { q: "How do I book a slot with a faculty member?", a: "Navigate to the Faculty Directory, find the desired faculty member, and click 'View Slots'. Select an available time slot and submit your booking request." },
  { q: "Can I cancel a pending request?", a: "Yes, go to 'My Bookings' and click the Cancel button on any pending request. Once a request is approved, you must contact the faculty directly to cancel." },
  { q: "How are notifications sent?", a: "You will receive in-app notifications whenever a booking status changes (approved, rejected, or cancelled)." },
  { q: "What is the maximum number of bookings allowed?", a: "Students can currently book up to 3 active slots per week across all departments to ensure fair access for everyone." }
];

export default function HelpCenter() {
  const [openFaq, setOpenFaq] = useState(null);

  return (
    <div className="help-page">
      <div className="dash-header animate-slide-up">
        <div>
          <h1 className="text-h2">Help Center</h1>
          <p className="text-body" style={{ color: 'var(--text-secondary)' }}>
            Find answers, tutorials, and support resources
          </p>
        </div>
      </div>


      <div className="help-faq animate-slide-up stagger-2">
        <h3 style={{ marginBottom: '1.25rem' }}>
          <HelpCircle size={18} /> Frequently Asked Questions
        </h3>
        <div className="faq-list">
          {faqData.map((item, i) => (
            <div key={i} className={`faq-item glass-card-static ${openFaq === i ? 'faq-open' : ''}`}>
              <button
                className="faq-question"
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
              >
                <span>{item.q}</span>
                {openFaq === i ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </button>
              {openFaq === i && (
                <div className="faq-answer animate-slide-up">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
