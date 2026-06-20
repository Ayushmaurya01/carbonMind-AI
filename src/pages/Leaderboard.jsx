import React, { useState } from 'react';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';

const Leaderboard = () => {
  const { leaderboard } = useAppData();
  const { currentUser } = useAuth();
  
  const [filterType, setFilterType] = useState('all-time'); // 'all-time' | 'monthly'

  // Sort and compile ranks based on selected filter
  const getRankedUsers = () => {
    if (!leaderboard) return [];
    // For mock demonstration, we shuffle points slightly if filter is 'monthly' to simulate dynamic sorting
    if (filterType === 'monthly') {
      return [...leaderboard]
        .map(u => ({ ...u, scoreForSort: Math.round(u.points * 0.75 + (u.uid === currentUser?.uid ? 80 : 20)) }))
        .sort((a, b) => b.scoreForSort - a.scoreForSort)
        .map((u, idx) => ({ ...u, rank: idx + 1 }));
    }
    return [...leaderboard].sort((a, b) => b.points - a.points).map((u, idx) => ({ ...u, rank: idx + 1 }));
  };

  const rankedList = getRankedUsers();

  const getRankBadge = (rank) => {
    switch (rank) {
      case 1: return <span className="rank-badge gold" aria-label="1st Place Gold Medal">🥇</span>;
      case 2: return <span className="rank-badge silver" aria-label="2nd Place Silver Medal">🥈</span>;
      case 3: return <span className="rank-badge bronze" aria-label="3rd Place Bronze Medal">🥉</span>;
      default: return <span className="rank-badge-num">{rank}</span>;
    }
  };

  return (
    <div className="leaderboard-container animate-slide-in">
      <header className="leaderboard-header">
        <h1>Eco Champions Leaderboard</h1>
        <p>Compete with environmentally conscious individuals. Earn eco points by completing challenges and logging footprints.</p>
      </header>

      {/* Filter Row */}
      <div className="leaderboard-filter-bar">
        <button 
          className={`btn ${filterType === 'all-time' ? 'btn-primary' : 'btn-glass'}`}
          onClick={() => setFilterType('all-time')}
          aria-label="Filter leaderboard by all-time eco points"
        >
          All-Time Points 🏆
        </button>
        <button 
          className={`btn ${filterType === 'monthly' ? 'btn-secondary' : 'btn-glass'}`}
          onClick={() => setFilterType('monthly')}
          aria-label="Filter leaderboard by monthly challenges"
        >
          Monthly Challenges ⚡
        </button>
      </div>

      {/* Rankings grid card */}
      <GlassCard className="leaderboard-table-card">
        <div className="leaderboard-table-header">
          <span className="col-rank">Rank</span>
          <span className="col-user">Champion</span>
          <span className="col-points">{filterType === 'all-time' ? 'Total Points' : 'Activity Rating'}</span>
        </div>

        <div className="leaderboard-list">
          {rankedList.length === 0 ? (
            <p className="no-leaderboard-text">Loading champion boards...</p>
          ) : (
            rankedList.map(u => {
              const isCurrentUser = u.uid === currentUser?.uid;
              const pointsDisplay = filterType === 'all-time' ? u.points : u.scoreForSort;
              return (
                <div 
                  key={u.uid} 
                  className={`leaderboard-row ${isCurrentUser ? 'current-user-row' : ''}`}
                >
                  <span className="col-rank">{getRankBadge(u.rank)}</span>
                  <div className="col-user user-cell">
                    <img 
                      src={u.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${u.displayName}`} 
                      alt="" 
                      className="user-avatar"
                    />
                    <span className="user-name">
                      {u.displayName} {isCurrentUser && <span className="self-tag">(You)</span>}
                    </span>
                  </div>
                  <span className="col-points points-value">{pointsDisplay} PTS</span>
                </div>
              );
            })
          )}
        </div>
      </GlassCard>

      <style>{`
        .leaderboard-container {
          max-width: 800px;
          margin: 0 auto;
          padding: 40px 24px;
        }
        .leaderboard-header {
          text-align: center;
          margin-bottom: 40px;
        }
        .leaderboard-header h1 {
          font-size: 2.2rem;
          margin-bottom: 10px;
        }
        .leaderboard-header p {
          color: var(--text-secondary);
        }
        .leaderboard-filter-bar {
          display: flex;
          justify-content: center;
          gap: 16px;
          margin-bottom: 30px;
        }
        .leaderboard-table-card {
          padding: 0;
          overflow: visible;
        }
        .leaderboard-table-header {
          display: grid;
          grid-template-columns: 0.5fr 2fr 1fr;
          padding: 18px 24px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          font-size: 0.8rem;
          font-weight: 700;
          text-transform: uppercase;
          color: var(--text-muted);
          letter-spacing: 0.05em;
        }
        .leaderboard-list {
          display: flex;
          flex-direction: column;
        }
        .leaderboard-row {
          display: grid;
          grid-template-columns: 0.5fr 2fr 1fr;
          padding: 16px 24px;
          align-items: center;
          border-bottom: 1px solid rgba(255, 255, 255, 0.03);
          transition: background-color var(--transition-fast);
        }
        .leaderboard-row:last-child {
          border-bottom: none;
        }
        .leaderboard-row:hover {
          background: rgba(255, 255, 255, 0.01);
        }
        .current-user-row {
          background: rgba(16, 185, 129, 0.06);
          border-left: 3px solid var(--accent-emerald);
        }
        .current-user-row:hover {
          background: rgba(16, 185, 129, 0.08);
        }
        .col-rank {
          display: flex;
          align-items: center;
          justify-content: flex-start;
        }
        .rank-badge {
          font-size: 1.5rem;
        }
        .rank-badge-num {
          font-weight: 700;
          font-size: 0.95rem;
          color: var(--text-secondary);
          padding-left: 6px;
        }
        .user-cell {
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .user-avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--glass-border);
        }
        .user-name {
          font-weight: 600;
          font-size: 0.95rem;
        }
        .self-tag {
          font-size: 0.75rem;
          color: var(--accent-sky);
          font-weight: 700;
          margin-left: 4px;
        }
        .points-value {
          font-weight: 700;
          color: var(--accent-sky);
          font-size: 0.95rem;
          font-family: var(--font-headings);
        }
        .no-leaderboard-text {
          font-size: 0.9rem;
          color: var(--text-muted);
          text-align: center;
          padding: 40px 0;
        }
      `}</style>
    </div>
  );
};

export default Leaderboard;
