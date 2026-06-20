import React from 'react';
import { Link } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import CarbonChart from '../components/CarbonChart';

const Dashboard = () => {
  const { carbonRecords, challenges, weeklyReports } = useAppData();
  const { userProfile } = useAuth();

  // If no records, prompt user to calculate
  const hasRecords = carbonRecords && carbonRecords.length > 0;
  const latestRecord = hasRecords ? carbonRecords[0] : null;

  // Calculations for footprint sizes
  const monthlyTotal = latestRecord ? latestRecord.total : 0;
  const dailyTotal = Math.round(monthlyTotal / 30);
  const yearlyTotal = Math.round(monthlyTotal * 12);
  const score = latestRecord ? latestRecord.score : 0;

  // Category breakdown for Doughnut Chart
  const doughnutData = {
    labels: ['Transport', 'Electricity', 'Water', 'Food', 'Waste'],
    datasets: [{
      data: latestRecord ? [
        latestRecord.transport, 
        latestRecord.electricity, 
        latestRecord.water, 
        latestRecord.food, 
        latestRecord.waste
      ] : [0, 0, 0, 0, 0],
      backgroundColor: [
        '#0ea5e9', // Sky blue
        '#f59e0b', // Amber
        '#6366f1', // Indigo
        '#10b981', // Emerald
        '#ef4444'  // Rose
      ],
      borderWidth: 0
    }]
  };

  // Trend Data for Line Chart (reverse order for chronological listing)
  const sortedRecords = [...(carbonRecords || [])].reverse().slice(-6);
  const lineData = {
    labels: sortedRecords.map(r => new Date(r.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })),
    datasets: [
      {
        label: 'Emissions (kg CO2e)',
        data: sortedRecords.map(r => r.total),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.3
      },
      {
        label: 'Eco Score',
        data: sortedRecords.map(r => r.score * 10), // Scale up to match line proportions
        borderColor: '#0ea5e9',
        backgroundColor: 'rgba(14, 165, 233, 0.05)',
        fill: false,
        borderDash: [5, 5],
        tension: 0.1,
        yAxisID: 'y1'
      }
    ]
  };

  const lineOptions = {
    scales: {
      y: {
        type: 'linear',
        display: true,
        position: 'left',
        title: {
          display: true,
          text: 'CO2e (kg)',
          color: '#94a3b8'
        }
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        min: 0,
        max: 1000,
        title: {
          display: true,
          text: 'Eco Score (x10)',
          color: '#94a3b8'
        },
        grid: {
          drawOnChartArea: false
        }
      }
    }
  };

  // Challenge metrics
  const activeChallenges = challenges.filter(c => !c.completed);
  const completedChallenges = challenges.filter(c => c.completed);
  const completionRate = challenges.length > 0 
    ? Math.round((completedChallenges.length / challenges.length) * 100) 
    : 0;

  // Badge mapping helper
  const getBadgeDetails = (badgeId) => {
    switch (badgeId) {
      case 'eco_pioneer':
        return { label: 'Eco Pioneer', icon: '🌱', desc: 'Welcome member badge' };
      case 'eco_guardian':
        return { label: 'Eco Guardian', icon: '🛡️', desc: 'Reached 250 eco points' };
      case 'eco_champion':
        return { label: 'Eco Champion', icon: '👑', desc: 'Reached 500+ points' };
      default:
        return { label: 'Green Partner', icon: '🍀', desc: 'Eco friendly ally' };
    }
  };

  return (
    <div className="dashboard-container animate-slide-in">
      <header className="dashboard-header">
        <div>
          <h1 className="dashboard-welcome">Hello, {userProfile?.displayName || 'Eco Partner'}</h1>
          <p className="dashboard-intro">Here is your real-time carbon footprint audit and sustainability checkpoints.</p>
        </div>
        <Link to="/calculator" className="btn btn-primary">
          Log Footprint +
        </Link>
      </header>

      {!hasRecords ? (
        <GlassCard className="dashboard-empty-card">
          <span className="empty-emoji" aria-hidden="true">📊</span>
          <h2>No Carbon Records Logged</h2>
          <p>
            To populate your carbon metrics, complete our footprint questionnaire. We will compile your transportation, energy, food, and water metrics into interactive charts.
          </p>
          <Link to="/calculator" className="btn btn-primary">
            Calculate Footprint Now
          </Link>
        </GlassCard>
      ) : (
        <div className="dashboard-grid">
          
          {/* Emissions Stats Panel */}
          <GlassCard className="stats-panel-wrapper">
            <h3>Emissions Breakdown</h3>
            <div className="metrics-cards-row">
              <div className="metric-cell">
                <span className="metric-title">Daily Average</span>
                <span className="metric-val">{dailyTotal} kg</span>
                <span className="metric-unit">CO2e / day</span>
              </div>
              <div className="metric-cell">
                <span className="metric-title">Monthly Total</span>
                <span className="metric-val text-emerald">{monthlyTotal} kg</span>
                <span className="metric-unit">CO2e / mo</span>
              </div>
              <div className="metric-cell">
                <span className="metric-title">Yearly Projection</span>
                <span className="metric-val">{yearlyTotal} kg</span>
                <span className="metric-unit">CO2e / yr</span>
              </div>
            </div>
            <div className="comparison-banner">
              <span className="comparison-emoji">🌍</span>
              <p>
                Your monthly footprint of **{monthlyTotal} kg CO2e** is **{monthlyTotal < 1300 ? '35% lower than' : 'higher than'}** the US national average (1,300 kg). Keep it up!
              </p>
            </div>
          </GlassCard>

          {/* Eco Score Speedo Gauge */}
          <GlassCard className="score-panel-wrapper">
            <h3>Sustainability Score</h3>
            <div className="score-dial-container">
              <svg className="score-dial" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                <circle 
                  cx="50" 
                  cy="50" 
                  r="40" 
                  fill="none" 
                  stroke="url(#dialGrad)" 
                  strokeWidth="8" 
                  strokeDasharray="251.2"
                  strokeDashoffset={251.2 - (251.2 * score) / 100}
                  strokeLinecap="round" 
                  transform="rotate(-90 50 50)"
                />
                <defs>
                  <linearGradient id="dialGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#0ea5e9" />
                    <stop offset="100%" stopColor="#10b981" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="score-dial-content">
                <span className="dial-value">{score}</span>
                <span className="dial-label">ECO Score</span>
              </div>
            </div>
            <div className="score-eval">
              <span className="score-badge" style={{
                color: score >= 80 ? 'var(--accent-emerald)' : (score >= 50 ? 'var(--accent-sky)' : 'var(--accent-rose)'),
                background: score >= 80 ? 'rgba(16,185,129,0.1)' : (score >= 50 ? 'rgba(14,165,233,0.1)' : 'rgba(239,68,68,0.1)'),
                border: `1px solid ${score >= 80 ? 'rgba(16,185,129,0.2)' : (score >= 50 ? 'rgba(14,165,233,0.2)' : 'rgba(239,68,68,0.2)')}`
              }}>
                {score >= 80 ? 'Eco Champion' : (score >= 50 ? 'Average Citizen' : 'High Emitter')}
              </span>
            </div>
          </GlassCard>

          {/* Line Chart Progress Trend */}
          <GlassCard className="chart-span-card">
            <h3>Emissions Trend</h3>
            <p className="chart-desc">Historical tracking of carbon calculations vs Sustainability Eco Scores</p>
            <div className="chart-area-wrapper">
              <CarbonChart type="line" data={lineData} options={lineOptions} />
            </div>
          </GlassCard>

          {/* Doughnut Category Split */}
          <GlassCard className="doughnut-card">
            <h3>Category Breakdown</h3>
            <p className="chart-desc">Emissions split by lifestyle sector</p>
            <div className="chart-area-wrapper">
              <CarbonChart type="doughnut" data={doughnutData} options={{ plugins: { legend: { position: 'bottom' } } }} />
            </div>
          </GlassCard>

          {/* Challenges Status Grid */}
          <GlassCard className="challenges-summary-card">
            <h3>Challenges Tracker</h3>
            <div className="challenges-stats-row">
              <div className="ch-stat-box">
                <span className="ch-stat-num">{activeChallenges.length}</span>
                <span className="ch-stat-lbl">Active</span>
              </div>
              <div className="ch-stat-box">
                <span className="ch-stat-num">{completedChallenges.length}</span>
                <span className="ch-stat-lbl">Completed</span>
              </div>
              <div className="ch-stat-box">
                <span className="ch-stat-num text-sky">{userProfile?.points || 0}</span>
                <span className="ch-stat-lbl">Points</span>
              </div>
            </div>
            
            <div className="progress-bar-wrapper">
              <div className="progress-bar-labels">
                <span>Completion Rate</span>
                <span>{completionRate}%</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${completionRate}%` }}></div>
              </div>
            </div>

            <Link to="/challenges" className="btn btn-glass w-100 btn-view-challenges">
              Manage Challenges
            </Link>
          </GlassCard>

          {/* Achievement Badges Card */}
          <GlassCard className="achievements-card">
            <h3>Eco Achievements</h3>
            <p className="chart-desc">Earn badges by completing challenges and scoring high</p>
            <div className="badges-list-grid">
              {['eco_pioneer', 'eco_guardian', 'eco_champion'].map(badgeId => {
                const isUnlocked = userProfile?.badges?.includes(badgeId);
                const details = getBadgeDetails(badgeId);
                return (
                  <div key={badgeId} className={`badge-item ${isUnlocked ? 'unlocked' : 'locked'}`} title={details.desc}>
                    <span className="badge-icon">{details.icon}</span>
                    <span className="badge-name">{details.label}</span>
                    <span className="badge-status">{isUnlocked ? 'Unlocked' : 'Locked'}</span>
                  </div>
                );
              })}
            </div>
          </GlassCard>

        </div>
      )}

      <style>{`
        .dashboard-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 40px 24px;
        }
        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
        }
        .dashboard-welcome {
          font-size: 2rem;
          margin-bottom: 6px;
        }
        .dashboard-intro {
          color: var(--text-secondary);
        }
        .dashboard-empty-card {
          text-align: center;
          padding: 80px 40px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 20px;
          max-width: 600px;
          margin: 40px auto;
        }
        .empty-emoji {
          font-size: 3rem;
        }
        .dashboard-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 24px;
        }
        .stats-panel-wrapper {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .metrics-cards-row {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }
        .metric-cell {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: var(--radius-md);
          padding: 16px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }
        .metric-title {
          font-size: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--text-muted);
          margin-bottom: 6px;
        }
        .metric-val {
          font-size: 1.6rem;
          font-weight: 800;
          font-family: var(--font-headings);
        }
        .text-emerald {
          color: var(--accent-emerald);
        }
        .metric-unit {
          font-size: 0.7rem;
          color: var(--text-muted);
          margin-top: 2px;
        }
        .comparison-banner {
          background: rgba(14, 165, 233, 0.06);
          border: 1px solid rgba(14, 165, 233, 0.15);
          border-radius: var(--radius-md);
          padding: 12px 16px;
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 0.85rem;
          line-height: 1.4;
          color: var(--text-secondary);
        }
        .comparison-emoji {
          font-size: 1.25rem;
        }
        .score-panel-wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          text-align: center;
          gap: 15px;
        }
        .score-dial-container {
          position: relative;
          width: 140px;
          height: 140px;
        }
        .score-dial {
          width: 100%;
          height: 100%;
        }
        .score-dial-content {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
        }
        .dial-value {
          font-size: 2.2rem;
          font-weight: 800;
          color: var(--text-primary);
          font-family: var(--font-headings);
          line-height: 1;
        }
        .dial-label {
          font-size: 0.65rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--text-muted);
          margin-top: 4px;
        }
        .score-eval {
          width: 100%;
        }
        .score-badge {
          display: inline-block;
          font-size: 0.8rem;
          font-weight: 700;
          padding: 6px 16px;
          border-radius: 20px;
          text-transform: uppercase;
          letter-spacing: 0.02em;
        }
        .chart-span-card {
          grid-column: span 2;
        }
        .chart-desc {
          font-size: 0.8rem;
          color: var(--text-muted);
          margin-bottom: 20px;
          margin-top: -6px;
        }
        .chart-area-wrapper {
          margin-top: 10px;
        }
        .challenges-summary-card {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 20px;
        }
        .challenges-stats-row {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
          text-align: center;
        }
        .ch-stat-box {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.04);
          border-radius: var(--radius-sm);
          padding: 10px;
        }
        .ch-stat-num {
          display: block;
          font-size: 1.4rem;
          font-weight: 700;
        }
        .text-sky {
          color: var(--accent-sky);
        }
        .ch-stat-lbl {
          font-size: 0.7rem;
          color: var(--text-muted);
          text-transform: uppercase;
        }
        .progress-bar-wrapper {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .progress-bar-labels {
          display: flex;
          justify-content: space-between;
          font-size: 0.8rem;
          font-weight: 500;
          color: var(--text-secondary);
        }
        .progress-track {
          height: 6px;
          background: rgba(255,255,255,0.06);
          border-radius: 4px;
          overflow: hidden;
        }
        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, var(--accent-sky) 0%, var(--accent-emerald) 100%);
          border-radius: 4px;
        }
        .btn-view-challenges {
          font-size: 0.85rem;
          padding: 10px;
        }
        .badges-list-grid {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .badge-item {
          display: flex;
          align-items: center;
          gap: 16px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.04);
          border-radius: var(--radius-md);
          padding: 10px 16px;
          transition: border-color var(--transition-fast);
        }
        .badge-item.unlocked {
          border-color: rgba(16, 185, 129, 0.15);
        }
        .badge-item.locked {
          opacity: 0.45;
        }
        .badge-icon {
          font-size: 1.6rem;
        }
        .badge-name {
          flex: 1;
          font-size: 0.9rem;
          font-weight: 600;
        }
        .badge-status {
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.02em;
        }
        .badge-item.unlocked .badge-status {
          color: var(--accent-emerald);
        }
        .badge-item.locked .badge-status {
          color: var(--text-muted);
        }

        @media (max-width: 992px) {
          .dashboard-grid {
            grid-template-columns: 1fr;
          }
          .chart-span-card {
            grid-column: span 1;
          }
          .metrics-cards-row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
