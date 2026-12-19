import { Tractor } from 'lucide-react';
import '../Login.css';

const features = ['Easy Booking', 'Live Tracking', 'Smart Billing'];

export default function AuthCard({ children, topRight }) {
  return (
    <main className="auth-page">
      <section className="auth-window">
        <div className="auth-form-side">
          {topRight && <div className="auth-card-tools">{topRight}</div>}
          {children}
        </div>
        <aside className="auth-visual" aria-label="AgriRent equipment rental">
          <div className="auth-visual-brand"><span><Tractor size={24} /></span> AgriRent</div>
          <div className="auth-tractor-art"><Tractor size={116} strokeWidth={1.15} /></div>
          <h2>Grow more with<br />the right equipment.</h2>
          <p>Book, track and manage farm equipment in one place.</p>
          <div className="auth-feature-chips">
            {features.map((feature) => <span key={feature}>{feature}</span>)}
          </div>
          <div className="auth-visual-orb auth-visual-orb-one" />
          <div className="auth-visual-orb auth-visual-orb-two" />
        </aside>
      </section>
    </main>
  );
}
