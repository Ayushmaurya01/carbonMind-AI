import React, { useState } from 'react';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { generatePersonalizedChallenges } from '../services/ai';
import GlassCard from '../components/GlassCard';

const Challenges = () => {
  const { challenges, createChallenge, checkInChallenge, carbonRecords } = useAppData();
  const { userProfile } = useAuth();
  
  const [generating, setGenerating] = useState(false);
  const [generatedList, setGeneratedList] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');

  const activeChallenges = challenges.filter(c => !c.completed);
  const completedChallenges = challenges.filter(c => c.completed);

  // Derive high emission sectors to target in generator
  const getCategoryPriorities = () => {
    if (!carbonRecords || carbonRecords.length === 0) return ['transport', 'energy', 'food'];
    const latest = carbonRecords[0];
    const categories = [
      { name: 'transport', val: latest.transport },
      { name: 'energy', val: latest.electricity },
      { name: 'food', val: latest.food },
      { name: 'water', val: latest.water },
      { name: 'waste', val: latest.waste }
    ];
    return categories.sort((a, b) => b.val - a.val).map(c => c.name);
  };

  const handleGenerateChallenges = async () => {
    setGenerating(true);
    setErrorMsg('');
    setGeneratedList([]);
    try {
      const score = userProfile?.sustainabilityScore || 80;
      const categories = getCategoryPriorities();
      
      const newList = await generatePersonalizedChallenges(score, categories);
      setGeneratedList(newList);
    } catch (error) {
      console.error("AI Challenge generation failed:", error);
      setErrorMsg("Failed to generate AI challenges. Please verify API key configuration.");
    } finally {
      setGenerating(false);
    }
  };

  const handleAcceptChallenge = async (ch) => {
    await createChallenge(ch);
    // Remove from generated display pool
    setGeneratedList(prev => prev.filter(item => item.title !== ch.title));
  };

  const getChallengeIcon = (type) => {
    switch (type) {
      case 'transport': return '🚗';
      case 'energy': return '⚡';
      case 'water': return '💧';
      case 'food': return '🍲';
      case 'waste': return '🗑️';
      default: return '🌱';
    }
  };

  return (
    <div className="challenges-container animate-slide-in">
      <header className="challenges-header">
        <h1>Eco Challenges Board</h1>
        <p>Adopt sustainable habits, complete challenges, and secure points to climb the leaderboard ranking.</p>
      </header>

      {/* Main challenges split */}
      <div className="challenges-layout">
        
        {/* Active Challenges list */}
        <section className="active-challenges-section">
          <h2>Active Challenges ({activeChallenges.length})</h2>
          {activeChallenges.length === 0 ? (
            <div className="empty-panel">
              <p>No active challenges. Generate personalized challenges below to get started!</p>
            </div>
          ) : (
            <div className="challenges-grid">
              {activeChallenges.map(c => (
                <GlassCard key={c.id} className="challenge-card animate-slide-in">
                  <div className="challenge-card-header">
                    <span className="challenge-icon-bubble">{getChallengeIcon(c.type)}</span>
                    <span className="challenge-points-badge">+{c.points} PTS</span>
                  </div>
                  <h3>{c.title}</h3>
                  <p>{c.goal}</p>
                  
                  <div className="challenge-progress-details">
                    <div className="progress-labels">
                      <span>Progress</span>
                      <span>{c.progress} / {c.target} Days</span>
                    </div>
                    <div className="progress-bar-track">
                      <div 
                        className="progress-bar-fill" 
                        style={{ width: `${(c.progress / c.target) * 100}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="challenge-actions">
                    <button 
                      className="btn btn-primary btn-sm"
                      onClick={() => checkInChallenge(c.id, c.progress + 1)}
                    >
                      Check-in Today ✔️
                    </button>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}
        </section>

        {/* AI Challenge Generator Widget */}
        <GlassCard className="generator-panel">
          <h2>AI Challenge Generator</h2>
          <p>Request our Gemini-powered engine to examine your carbon footprint records and propose new customized challenges.</p>
          
          <button 
            className="btn btn-secondary w-100 btn-generate" 
            onClick={handleGenerateChallenges}
            disabled={generating}
          >
            {generating ? 'Generating Challenges...' : 'Generate New Challenges ✨'}
          </button>

          {errorMsg && (
            <div className="alert alert-error mt-4" style={{ marginTop: '16px' }}>
              {errorMsg}
            </div>
          )}

          {generatedList.length > 0 && (
            <div className="generated-pool-list" style={{ marginTop: '24px' }}>
              <h3>Suggested Challenges</h3>
              <div className="suggested-pool-grid">
                {generatedList.map((ch, idx) => (
                  <div key={idx} className="suggested-item-row">
                    <span className="suggested-icon">{getChallengeIcon(ch.type)}</span>
                    <div className="suggested-details">
                      <span className="suggested-title">{ch.title}</span>
                      <span className="suggested-goal">{ch.goal}</span>
                    </div>
                    <div className="suggested-actions">
                      <span className="suggested-points">+{ch.points} pts</span>
                      <button 
                        className="btn btn-primary btn-xs"
                        onClick={() => handleAcceptChallenge(ch)}
                      >
                        Accept
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </GlassCard>

        {/* Completed Challenges History */}
        {completedChallenges.length > 0 && (
          <section className="completed-history-section">
            <h2>Completed Challenges ({completedChallenges.length})</h2>
            <div className="completed-list-row">
              {completedChallenges.map(c => (
                <div key={c.id} className="completed-badge-item">
                  <span className="completed-icon">{getChallengeIcon(c.type)}</span>
                  <div className="completed-text">
                    <span className="completed-title">{c.title}</span>
                    <span className="completed-date">Completed on {new Date(c.dateUpdated || c.dateStarted).toLocaleDateString()}</span>
                  </div>
                  <span className="completed-points-highlight">+{c.points} Points</span>
                </div>
              ))}
            </div>
          </section>
        )}

      </div>

      <style>{`
        .challenges-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 40px 24px;
        }
        .challenges-header {
          text-align: center;
          margin-bottom: 40px;
        }
        .challenges-header h1 {
          font-size: 2.2rem;
          margin-bottom: 10px;
        }
        .challenges-header p {
          color: var(--text-secondary);
        }
        .challenges-layout {
          display: grid;
          grid-template-columns: 1.6fr 1fr;
          gap: 30px;
        }
        .active-challenges-section h2, .completed-history-section h2, .generator-panel h2 {
          font-size: 1.4rem;
          margin-bottom: 20px;
        }
        .empty-panel {
          background: rgba(255, 255, 255, 0.01);
          border: 1px dashed var(--glass-border);
          border-radius: var(--radius-lg);
          padding: 40px;
          text-align: center;
          color: var(--text-muted);
        }
        .challenges-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 20px;
        }
        .challenge-card {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .challenge-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .challenge-icon-bubble {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--glass-border);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.25rem;
        }
        .challenge-points-badge {
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--accent-sky);
          background: rgba(14, 165, 233, 0.1);
          border: 1px solid rgba(14, 165, 233, 0.2);
          padding: 3px 8px;
          border-radius: 20px;
        }
        .challenge-progress-details {
          display: flex;
          flex-direction: column;
          gap: 6px;
          margin-top: 10px;
        }
        .progress-labels {
          display: flex;
          justify-content: space-between;
          font-size: 0.75rem;
          color: var(--text-secondary);
        }
        .progress-bar-track {
          height: 4px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 2px;
          overflow: hidden;
        }
        .progress-bar-fill {
          height: 100%;
          background: var(--accent-sky);
          border-radius: 2px;
          transition: width var(--transition-normal);
        }
        .challenge-actions {
          margin-top: 10px;
        }
        .generator-panel {
          height: fit-content;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .generator-panel p {
          font-size: 0.9rem;
          color: var(--text-secondary);
          line-height: 1.5;
        }
        .btn-generate {
          padding: 12px;
        }
        .suggested-pool-grid {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .suggested-item-row {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: var(--radius-md);
          padding: 12px;
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .suggested-icon {
          font-size: 1.4rem;
          flex-shrink: 0;
        }
        .suggested-details {
          flex: 1;
          display: flex;
          flex-direction: column;
        }
        .suggested-title {
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-primary);
        }
        .suggested-goal {
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-top: 2px;
        }
        .suggested-actions {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 6px;
        }
        .suggested-points {
          font-size: 0.7rem;
          font-weight: 700;
          color: var(--accent-emerald);
        }
        .btn-xs {
          padding: 4px 8px;
          font-size: 0.7rem;
          border-radius: var(--radius-sm);
        }
        .completed-history-section {
          grid-column: span 2;
          margin-top: 20px;
        }
        .completed-list-row {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .completed-badge-item {
          background: rgba(16, 185, 129, 0.04);
          border: 1px solid rgba(16, 185, 129, 0.15);
          border-radius: var(--radius-md);
          padding: 12px 18px;
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .completed-icon {
          font-size: 1.5rem;
          filter: grayscale(0.5);
        }
        .completed-text {
          flex: 1;
          display: flex;
          flex-direction: column;
        }
        .completed-title {
          font-weight: 600;
          text-decoration: line-through;
          color: var(--text-secondary);
        }
        .completed-date {
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-top: 2px;
        }
        .completed-points-highlight {
          color: var(--accent-emerald);
          font-weight: 700;
          font-size: 0.9rem;
        }
        
        @media (max-width: 992px) {
          .challenges-layout {
            grid-template-columns: 1fr;
          }
          .completed-history-section {
            grid-column: span 1;
          }
        }
      `}</style>
    </div>
  );
};

export default Challenges;
