import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';

const LandingPage = () => {
  const { currentUser } = useAuth();

  return (
    <div className="landing-container animate-slide-in">
      {/* Hero Section */}
      <header className="hero-section">
        <div className="hero-content">
          <span className="pill-tag">🌱 The AI Carbon Footprint Revolution</span>
          <h1 className="hero-title">
            Understand, Track, and <br />
            <span className="gradient-highlight">Shrink Your Carbon Footprint</span>
          </h1>
          <p className="hero-subtitle">
            CarbonMind AI integrates machine learning and real-time tracking to deliver personalized eco-coaching, smart calculations, and rewards for a cleaner tomorrow.
          </p>
          <div className="hero-actions">
            {currentUser ? (
              <Link to="/dashboard" className="btn btn-primary btn-lg">
                Go to Dashboard ⚡
              </Link>
            ) : (
              <>
                <Link to="/signup" className="btn btn-primary btn-lg">
                  Join the Movement
                </Link>
                <Link to="/calculator" className="btn btn-glass btn-lg">
                  Calculate Free
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Footprint / Earth SVG Animation */}
        <div className="hero-graphic">
          <div className="graphic-backdrop"></div>
          <svg className="footprint-svg animate-float" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="leafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="100%" stopColor="#0ea5e9" />
              </linearGradient>
              <radialGradient id="globeGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#0f172a" />
              </radialGradient>
            </defs>
            {/* Soft Glow */}
            <circle cx="100" cy="100" r="75" fill="none" stroke="url(#leafGrad)" strokeWidth="0.5" opacity="0.3" strokeDasharray="5,5" />
            <circle cx="100" cy="100" r="65" fill="url(#globeGrad)" filter="drop-shadow(0px 8px 16px rgba(16,185,129,0.15))" />
            
            {/* Latitude / Longitude lines */}
            <path d="M40 100 A60 60 0 0 0 160 100" fill="none" stroke="#334155" strokeWidth="1" />
            <path d="M45 70 A60 60 0 0 0 155 70" fill="none" stroke="#334155" strokeWidth="1" />
            <path d="M45 130 A60 60 0 0 0 155 130" fill="none" stroke="#334155" strokeWidth="1" />
            <path d="M100 35 A65 65 0 0 0 100 165" fill="none" stroke="#334155" strokeWidth="1" />
            <path d="M70 40 A65 65 0 0 0 70 160" fill="none" stroke="#334155" strokeWidth="1" />
            <path d="M130 40 A65 65 0 0 0 130 160" fill="none" stroke="#334155" strokeWidth="1" />

            {/* Earth Continents (Abstracted Eco Shapes) */}
            <path d="M80 60 Q90 50 110 55 T120 70 T110 90 T90 85 Z" fill="#10b981" opacity="0.8" />
            <path d="M60 110 Q70 100 90 115 T110 130 T80 145 Z" fill="#0ea5e9" opacity="0.8" />
            <path d="M125 100 Q135 90 140 105 T130 120 Z" fill="#10b981" opacity="0.6" />
            
            {/* Overlaying Leaf/Footprint Silhouette */}
            <path d="M100 35 C70 50 55 90 60 125 C65 155 90 170 100 170 C110 170 135 155 140 125 C145 90 130 50 100 35 Z" 
                  fill="none" stroke="url(#leafGrad)" strokeWidth="4" strokeLinecap="round" />
            <path d="M100 35 L100 170" fill="none" stroke="url(#leafGrad)" strokeWidth="2" opacity="0.7" />
            <path d="M100 70 Q85 85 70 90" fill="none" stroke="url(#leafGrad)" strokeWidth="2" opacity="0.7" />
            <path d="M100 100 Q115 115 130 120" fill="none" stroke="url(#leafGrad)" strokeWidth="2" opacity="0.7" />
            <path d="M100 130 Q85 145 75 150" fill="none" stroke="url(#leafGrad)" strokeWidth="2" opacity="0.7" />
          </svg>
        </div>
      </header>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="section-header">
          <h2>The Climate Equation</h2>
          <p>Key metrics detailing the current state of global warming and individual action targets.</p>
        </div>
        <div className="stats-grid">
          <GlassCard hoverable={true} className="stat-card">
            <span className="stat-value">425 ppm</span>
            <span className="stat-label">Atmospheric CO2 Level</span>
            <p className="stat-desc">Highest concentration in human history, rising at 2.4 ppm annually.</p>
          </GlassCard>
          <GlassCard hoverable={true} className="stat-card">
            <span className="stat-value">+1.2 °C</span>
            <span className="stat-label">Global Temp Anomalies</span>
            <p className="stat-desc">Average temperature increase compared to pre-industrial baselines.</p>
          </GlassCard>
          <GlassCard hoverable={true} className="stat-card">
            <span className="stat-value">2,000 kg</span>
            <span className="stat-label">Target Individual Goal</span>
            <p className="stat-desc">The yearly CO2 cap per person needed to limit warming to 1.5°C.</p>
          </GlassCard>
        </div>
      </section>

      {/* Features showcase */}
      <section className="features-section">
        <div className="section-header">
          <h2>Platform Features</h2>
          <p>CarbonMind AI compiles everything you need to audit, understand, and reduce your ecological footprint.</p>
        </div>
        <div className="features-grid">
          <div className="feature-item">
            <div className="feature-icon">📊</div>
            <h3>Smart Calculator</h3>
            <p>Audit emissions across travel, electricity, water, diet, and trash with quick sliders and clear outputs.</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon">💬</div>
            <h3>AI Sustainability Coach</h3>
            <p>Interact with our Gemini-powered specialist. Solve doubts, fetch green alternatives, and create guides.</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon">🏆</div>
            <h3>Gamified Challenges</h3>
            <p>Accept personalized eco-challenges. Log progress daily, secure score points, and unlock achievements.</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon">📈</div>
            <h3>Interactive Dashboard</h3>
            <p>View footprint breakdowns in Chart.js graphs, assess targets, and review score progress indicators.</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon">📄</div>
            <h3>Weekly AI Reports</h3>
            <p>Generate detailed weekly carbon audits. Upload reports to Cloud Storage or download locally.</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon">👑</div>
            <h3>Eco Leaderboards</h3>
            <p>Rank alongside global eco partners. Compete monthly on points to drive continuous motivation.</p>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="testimonials-section">
        <div className="section-header">
          <h2>Eco Champions Feedback</h2>
          <p>See how individuals are using CarbonMind AI to change habits and reduce footprints.</p>
        </div>
        <div className="testimonials-grid">
          <GlassCard className="testimonial-card">
            <p className="quote">"The calculator took me 2 minutes, and the AI coach gave me a cold-water wash checklist that immediately saved me $15 on my power bill. Highly recommend!"</p>
            <div className="author">
              <img src="https://api.dicebear.com/7.x/bottts/svg?seed=Marcus" alt="Marcus" />
              <div>
                <span className="author-name">Marcus Bennett</span>
                <span className="author-title">Graduate Student</span>
              </div>
            </div>
          </GlassCard>
          <GlassCard className="testimonial-card">
            <p className="quote">"Our family uses the challenge generator to compete on points. The kids actually turn off standby switches now! A game changer for eco-habits."</p>
            <div className="author">
              <img src="https://api.dicebear.com/7.x/bottts/svg?seed=Sarah" alt="Sarah" />
              <div>
                <span className="author-name">Sarah Jenkins</span>
                <span className="author-title">Sustainability Coordinator</span>
              </div>
            </div>
          </GlassCard>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-links">
          <div className="footer-col">
            <h4>CarbonMind AI</h4>
            <p>Empowering global citizens to balance greenhouse gas footprints using intelligent technology.</p>
          </div>
          <div className="footer-col">
            <h4>Resources</h4>
            <a href="https://www.ipcc.ch/" target="_blank" rel="noopener noreferrer">IPCC Assessment Reports</a>
            <a href="https://www.epa.gov/ghgemissions/individual-greenhouse-gas-emissions-calculator" target="_blank" rel="noopener noreferrer">EPA Emission Data</a>
            <a href="https://www.carbonfootprint.com/" target="_blank" rel="noopener noreferrer">Carbon Offsetting Guides</a>
          </div>
          <div className="footer-col">
            <h4>Explore</h4>
            <Link to="/calculator">Carbon Calculator</Link>
            <Link to="/resources">Eco Library</Link>
            <Link to="/leaderboard">Top Champions</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} CarbonMind AI Platform. Built for Google Ecosystem Integration.</p>
        </div>
      </footer>

      <style>{`
        .landing-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 40px 24px;
        }
        .hero-section {
          display: grid;
          grid-template-columns: 1.2fr 0.8fr;
          gap: 40px;
          align-items: center;
          padding: 60px 0;
        }
        .hero-content {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 20px;
        }
        .pill-tag {
          background: rgba(16, 185, 129, 0.1);
          border: 1px solid rgba(16, 185, 129, 0.25);
          color: var(--accent-emerald);
          font-size: 0.85rem;
          font-weight: 600;
          padding: 6px 16px;
          border-radius: 30px;
        }
        .hero-title {
          font-size: 3rem;
          font-weight: 800;
          line-height: 1.15;
        }
        .gradient-highlight {
          background: linear-gradient(135deg, var(--accent-emerald) 0%, var(--accent-sky) 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .hero-subtitle {
          font-size: 1.1rem;
          color: var(--text-secondary);
          max-width: 540px;
        }
        .hero-actions {
          display: flex;
          gap: 16px;
          margin-top: 10px;
        }
        .hero-graphic {
          position: relative;
          display: flex;
          justify-content: center;
          align-items: center;
        }
        .graphic-backdrop {
          position: absolute;
          width: 250px;
          height: 250px;
          background: radial-gradient(circle, rgba(16, 185, 129, 0.15) 0%, transparent 70%);
          z-index: 0;
        }
        .footprint-svg {
          width: 100%;
          max-width: 320px;
          height: auto;
          z-index: 1;
        }
        .section-header {
          text-align: center;
          margin-bottom: 40px;
        }
        .section-header h2 {
          font-size: 2.2rem;
          margin-bottom: 12px;
        }
        .section-header p {
          color: var(--text-secondary);
          max-width: 600px;
          margin: 0 auto;
        }
        .stats-section, .features-section, .testimonials-section {
          padding: 80px 0;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
        }
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 24px;
        }
        .stat-card {
          text-align: center;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .stat-value {
          font-size: 2.8rem;
          font-weight: 800;
          color: var(--accent-sky);
          font-family: var(--font-headings);
        }
        .stat-label {
          font-weight: 600;
          font-size: 1.05rem;
        }
        .stat-desc {
          font-size: 0.85rem;
          color: var(--text-muted);
        }
        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
          gap: 30px;
        }
        .feature-item {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.04);
          border-radius: var(--radius-lg);
          padding: 24px;
          transition: all var(--transition-normal);
        }
        .feature-item:hover {
          background: rgba(255, 255, 255, 0.04);
          border-color: rgba(16, 185, 129, 0.15);
          transform: translateY(-4px);
        }
        .feature-icon {
          font-size: 2rem;
          margin-bottom: 16px;
        }
        .feature-item h3 {
          font-size: 1.25rem;
          margin-bottom: 8px;
        }
        .feature-item p {
          color: var(--text-secondary);
          font-size: 0.9rem;
        }
        .testimonials-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
          gap: 30px;
        }
        .testimonial-card {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 30px;
        }
        .quote {
          font-style: italic;
          color: var(--text-secondary);
        }
        .author {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .author img {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          border: 2px solid var(--accent-sky);
          background: rgba(255, 255, 255, 0.05);
        }
        .author-name {
          display: block;
          font-weight: 600;
          color: var(--text-primary);
        }
        .author-title {
          font-size: 0.75rem;
          color: var(--text-muted);
        }
        .landing-footer {
          margin-top: 80px;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
          padding-top: 60px;
        }
        .footer-links {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr;
          gap: 40px;
          margin-bottom: 40px;
        }
        .footer-col h4 {
          margin-bottom: 20px;
          font-size: 1.1rem;
        }
        .footer-col p {
          color: var(--text-secondary);
          font-size: 0.9rem;
          max-width: 320px;
        }
        .footer-col a {
          display: block;
          margin-bottom: 12px;
          font-size: 0.9rem;
          color: var(--text-secondary);
          transition: color var(--transition-fast);
        }
        .footer-col a:hover {
          color: var(--accent-emerald);
        }
        .footer-bottom {
          text-align: center;
          padding-top: 30px;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
          font-size: 0.85rem;
          color: var(--text-muted);
        }

        @media (max-width: 992px) {
          .hero-section {
            grid-template-columns: 1fr;
            text-align: center;
            padding: 40px 0;
          }
          .hero-content {
            align-items: center;
          }
          .hero-title {
            font-size: 2.4rem;
          }
          .hero-graphic {
            order: -1;
          }
          .footprint-svg {
            max-width: 240px;
          }
          .footer-links {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default LandingPage;
