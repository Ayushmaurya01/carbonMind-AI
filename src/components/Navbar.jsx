import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import { useMock } from '../services/firebase/index';

const Navbar = () => {
  const { currentUser, userProfile, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const isActive = (path) => location.pathname === path;
  const linkClass = (path) => `nav-link ${isActive(path) ? 'active' : ''}`.trim();

  return (
    <nav className="navbar" aria-label="Main Navigation">
      <div className="navbar-container">
        {/* Logo / Brand */}
        <Link to="/" className="brand-logo" aria-label="CarbonMind AI Home">
          <span className="logo-emoji" aria-hidden="true">🌱</span>
          <span className="logo-text">CarbonMind <span className="highlight-text">AI</span></span>
        </Link>

        {/* Local Mock Indicator */}
        {useMock && (
          <span className="mock-badge" title="Running in Local-first offline mode. Set keys in .env to connect to Google Cloud services.">
            Offline Mode
          </span>
        )}

        {/* Mobile Hamburger Button */}
        <button 
          className={`hamburger ${mobileMenuOpen ? 'open' : ''}`}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-expanded={mobileMenuOpen}
          aria-label="Toggle menu"
          aria-controls="nav-menu"
        >
          <span className="bar"></span>
          <span className="bar"></span>
          <span className="bar"></span>
        </button>

        {/* Nav Links */}
        <div 
          id="nav-menu" 
          className={`nav-menu-wrapper ${mobileMenuOpen ? 'show' : ''}`}
        >
          {currentUser ? (
            <div className="menu-links">
              <Link to="/dashboard" className={linkClass('/dashboard')} onClick={() => setMobileMenuOpen(false)}>Dashboard</Link>
              <Link to="/calculator" className={linkClass('/calculator')} onClick={() => setMobileMenuOpen(false)}>Calculator</Link>
              <Link to="/coach" className={linkClass('/coach')} onClick={() => setMobileMenuOpen(false)}>Coach</Link>
              <Link to="/challenges" className={linkClass('/challenges')} onClick={() => setMobileMenuOpen(false)}>Challenges</Link>
              <Link to="/leaderboard" className={linkClass('/leaderboard')} onClick={() => setMobileMenuOpen(false)}>Leaderboard</Link>
              <Link to="/weekly-report" className={linkClass('/weekly-report')} onClick={() => setMobileMenuOpen(false)}>Report</Link>
              <Link to="/resources" className={linkClass('/resources')} onClick={() => setMobileMenuOpen(false)}>Resources</Link>

              {/* User Session Profile details */}
              <div className="user-profile-widget">
                <img 
                  src={userProfile?.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${userProfile?.displayName || 'eco'}`}
                  alt={`${userProfile?.displayName || 'Eco Partner'}'s Avatar`}
                  className="nav-avatar"
                />
                <div className="profile-details-inline">
                  <span className="profile-name">{userProfile?.displayName || 'Eco Partner'}</span>
                  <span className="profile-separator" aria-hidden="true">&bull;</span>
                  <span className="profile-points">⚡ {userProfile?.points || 0} pts</span>
                </div>
                <button 
                  onClick={handleLogout} 
                  className="btn btn-danger btn-logout" 
                  aria-label="Logout user session"
                >
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <div className="menu-auth-actions">
              <Link to="/login" className="nav-link-auth" onClick={() => setMobileMenuOpen(false)}>Sign In</Link>
              <Link to="/signup" className="btn btn-primary btn-signup-nav" onClick={() => setMobileMenuOpen(false)}>Get Started</Link>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .navbar {
          background: rgba(10, 15, 30, 0.7);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          position: sticky;
          top: 0;
          left: 0;
          right: 0;
          z-index: 1000;
          height: 72px;
          display: flex;
          align-items: center;
          flex-shrink: 0;
        }
        .navbar-container {
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 16px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          position: relative;
          gap: 12px;
          flex-wrap: nowrap;
        }
        .brand-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          font-family: var(--font-headings);
          font-weight: 800;
          font-size: 1.35rem;
          color: var(--text-primary);
          flex-shrink: 0;
          white-space: nowrap;
        }
        .logo-emoji {
          font-size: 1.5rem;
        }
        .highlight-text {
          background: linear-gradient(135deg, var(--accent-emerald) 0%, var(--accent-sky) 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .mock-badge {
          background: rgba(234, 179, 8, 0.1);
          border: 1px solid rgba(234, 179, 8, 0.3);
          color: var(--accent-amber);
          font-size: 0.75rem;
          font-weight: 600;
          padding: 3px 8px;
          border-radius: 20px;
          margin-left: 4px;
          letter-spacing: 0.02em;
          flex-shrink: 0;
          white-space: nowrap;
        }
        .hamburger {
          display: none;
          flex-direction: column;
          gap: 6px;
          width: 30px;
          height: 24px;
          z-index: 1010;
          flex-shrink: 0;
        }
        .hamburger .bar {
          height: 3px;
          width: 100%;
          background-color: var(--text-primary);
          border-radius: 10px;
          transition: all 0.3s ease;
        }
        .hamburger.open .bar:nth-child(1) {
          transform: translateY(9px) rotate(45deg);
        }
        .hamburger.open .bar:nth-child(2) {
          opacity: 0;
        }
        .hamburger.open .bar:nth-child(3) {
          transform: translateY(-9px) rotate(-45deg);
        }
        .nav-menu-wrapper {
          display: flex;
          align-items: center;
          flex-shrink: 1;
          overflow-x: auto;
          scrollbar-width: none; /* Firefox */
          -ms-overflow-style: none; /* IE 10+ */
          max-width: 100%;
        }
        .nav-menu-wrapper::-webkit-scrollbar {
          display: none; /* Safari and Chrome */
        }
        .menu-links {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: nowrap;
          flex-shrink: 0;
        }
        .nav-link {
          font-size: 0.88rem;
          font-weight: 500;
          color: var(--text-secondary);
          transition: color var(--transition-fast);
          padding: 8px 2px;
          position: relative;
          white-space: nowrap;
          flex-shrink: 0;
        }
        .nav-link:hover {
          color: var(--text-primary);
        }
        .nav-link.active {
          color: var(--accent-emerald);
          font-weight: 600;
        }
        .nav-link.active::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 4px;
          right: 4px;
          height: 2px;
          background: var(--accent-emerald);
          border-radius: 4px;
        }
        .user-profile-widget {
          display: flex;
          align-items: center;
          gap: 8px;
          padding-left: 10px;
          border-left: 1px solid rgba(255, 255, 255, 0.1);
          flex-shrink: 0;
          flex-wrap: nowrap;
        }
        .nav-avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          border: 2px solid var(--accent-emerald);
          background: rgba(255, 255, 255, 0.05);
          flex-shrink: 0;
        }
        .profile-details-inline {
          display: flex;
          align-items: center;
          gap: 6px;
          white-space: nowrap;
          flex-shrink: 0;
        }
        .profile-name {
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--text-primary);
          white-space: nowrap;
          flex-shrink: 0;
        }
        .profile-separator {
          color: var(--text-muted);
          font-size: 0.8rem;
          user-select: none;
        }
        .profile-points {
          font-size: 0.8rem;
          font-weight: 700;
          color: var(--accent-sky);
          white-space: nowrap;
          flex-shrink: 0;
        }
        .btn-logout {
          padding: 6px 12px;
          font-size: 0.75rem;
          border-radius: var(--radius-sm);
          flex-shrink: 0;
          white-space: nowrap;
        }
        .menu-auth-actions {
          display: flex;
          align-items: center;
          gap: 20px;
          flex-shrink: 0;
          flex-wrap: nowrap;
        }
        .nav-link-auth {
          font-size: 0.95rem;
          font-weight: 600;
          color: var(--text-secondary);
          transition: color var(--transition-fast);
          white-space: nowrap;
          flex-shrink: 0;
        }
        .nav-link-auth:hover {
          color: var(--text-primary);
        }
        .btn-signup-nav {
          padding: 8px 18px;
          font-size: 0.85rem;
          flex-shrink: 0;
          white-space: nowrap;
        }
        
        @media (max-width: 1100px) {
          .hamburger {
            display: flex;
          }
          .nav-menu-wrapper {
            position: fixed;
            top: 72px;
            left: 0;
            right: 0;
            bottom: 0;
            background: var(--bg-dark);
            height: calc(100vh - 72px);
            padding: 30px 24px;
            flex-direction: column;
            align-items: stretch;
            transform: translateX(100%);
            transition: transform var(--transition-normal);
            z-index: 999;
            overflow-y: auto;
            scrollbar-width: auto;
          }
          .nav-menu-wrapper.show {
            transform: translateX(0);
          }
          .menu-links, .menu-auth-actions {
            flex-direction: column;
            align-items: stretch;
            gap: 24px;
            flex-shrink: 1;
          }
          .nav-link {
            font-size: 1.15rem;
            padding: 12px 0;
            border-bottom: 1px solid rgba(255, 255, 255, 0.05);
            white-space: normal;
          }
          .nav-link.active::after {
            display: none;
          }
          .user-profile-widget {
            border-left: none;
            padding-left: 0;
            margin-top: 10px;
            flex-direction: row;
            justify-content: space-between;
            background: rgba(255, 255, 255, 0.02);
            padding: 16px;
            border-radius: var(--radius-md);
            flex-shrink: 1;
            flex-wrap: wrap;
            gap: 16px;
          }
          .profile-details-inline {
            flex: 1;
            justify-content: flex-start;
          }
          .btn-logout {
            order: 3;
          }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
