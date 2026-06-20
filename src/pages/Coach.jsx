import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import { chatWithCoach } from '../services/ai';
import { trackCoachingInteraction } from '../services/firebase/analytics';
import GlassCard from '../components/GlassCard';

const Coach = () => {
  const { userProfile } = useAuth();
  const { carbonRecords } = useAppData();
  
  const [messages, setMessages] = useState([
    {
      role: 'model',
      text: `Hello! I'm your CarbonMind AI Sustainability Coach. 🌲 
      
I can analyze your carbon footprint inputs, give you tips to lower emissions, or answer any eco questions you have. 

Try asking one of the quick suggestions below, or write your own question!`
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Setup prompt context using latest carbon calculation inputs
  const getContextPayload = () => {
    if (!carbonRecords || carbonRecords.length === 0) return null;
    const latest = carbonRecords[0];
    return {
      totalEmissions: latest.total,
      sustainabilityScore: latest.score,
      transport: { emissions: latest.transport, details: latest.inputs?.transportType },
      electricity: { emissions: latest.electricity, details: `${latest.inputs?.electricityKwh} kWh/month` },
      water: { emissions: latest.water, details: `${latest.inputs?.waterGallons} gal/day` },
      food: { emissions: latest.food, details: latest.inputs?.foodPreference },
      waste: { emissions: latest.waste, details: latest.inputs?.wasteFrequency }
    };
  };

  const handleSendMessage = async (textToSend) => {
    if (!textToSend.trim() || loading) return;

    const userMessage = { role: 'user', text: textToSend };
    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setLoading(true);

    try {
      const context = getContextPayload();
      
      // Call the abstracted AI router service
      const aiResponseText = await chatWithCoach(messages, textToSend, context);
      
      setMessages(prev => [...prev, { role: 'model', text: aiResponseText }]);
      trackCoachingInteraction(textToSend.length, !!context);
    } catch (error) {
      console.error("AI Coach interaction failed:", error);
      setMessages(prev => [...prev, { 
        role: 'model', 
        text: `⚠️ **Coach Error**: ${error.message || 'Failed to contact AI service. Ensure keys are active.'}` 
      }]);
    } finally {
      setLoading(false);
    }
  };

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const presetQuestions = [
    { label: 'Unplug vampire power 🔌', query: 'How can I stop vampire power draw on appliances?' },
    { label: 'Lower commute footprint 🚗', query: 'What are the easiest ways to cut down transportation emissions?' },
    { label: 'Plant-based diet impact 🍲', query: 'If I go vegetarian 3 days a week, how much carbon do I save?' },
    { label: 'Composting guide 🗑️', query: 'Explain the benefits of composting and how I can start at home.' }
  ];

  return (
    <div className="coach-container animate-slide-in">
      <header className="coach-header">
        <h1>AI Sustainability Coach</h1>
        <p>Ask our Gemini-powered advisor questions, draft action steps, and explore green alternatives.</p>
      </header>

      <div className="coach-chat-layout">
        {/* Messages Card */}
        <GlassCard className="chat-window-card">
          <div className="chat-messages-container">
            {messages.map((m, idx) => (
              <div key={idx} className={`chat-bubble-row ${m.role}`}>
                {m.role === 'model' && (
                  <span className="coach-avatar-bubble" aria-hidden="true">🤖</span>
                )}
                <div className="chat-bubble">
                  {/* Simplistic formatting: replace line breaks with paragraph lines */}
                  {m.text.split('\n\n').map((para, pIdx) => {
                    // Check for lists
                    if (para.startsWith('* ') || para.startsWith('- ') || para.match(/^\d+\./)) {
                      return (
                        <div key={pIdx} className="bullet-paragraph">
                          {para.split('\n').map((li, lIdx) => (
                            <p key={lIdx} style={{ margin: '4px 0' }}>{li}</p>
                          ))}
                        </div>
                      );
                    }
                    return <p key={pIdx} className="chat-para">{para}</p>;
                  })}
                </div>
              </div>
            ))}
            
            {/* Loading bubble */}
            {loading && (
              <div className="chat-bubble-row model">
                <span className="coach-avatar-bubble" aria-hidden="true">🤖</span>
                <div className="chat-bubble loading-bubble">
                  <span className="typing-dot"></span>
                  <span className="typing-dot"></span>
                  <span className="typing-dot"></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick presets */}
          <div className="chat-presets-bar">
            {presetQuestions.map((q, idx) => (
              <button 
                key={idx} 
                className="btn btn-glass preset-btn"
                onClick={() => handleSendMessage(q.query)}
                disabled={loading}
              >
                {q.label}
              </button>
            ))}
          </div>

          {/* Input Form */}
          <form 
            onSubmit={(e) => { e.preventDefault(); handleSendMessage(inputText); }} 
            className="chat-input-row"
          >
            <input 
              type="text" 
              className="form-input chat-input" 
              placeholder="Ask about footprints, energy efficiency, diet changes..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={loading}
              aria-label="Send message to Coach"
            />
            <button type="submit" className="btn btn-primary send-btn" disabled={loading || !inputText.trim()}>
              Send 🚀
            </button>
          </form>
        </GlassCard>
      </div>

      <style>{`
        .coach-container {
          max-width: 900px;
          margin: 0 auto;
          padding: 40px 24px;
        }
        .coach-header {
          text-align: center;
          margin-bottom: 30px;
        }
        .coach-header h1 {
          font-size: 2.2rem;
          margin-bottom: 10px;
        }
        .coach-header p {
          color: var(--text-secondary);
        }
        .chat-window-card {
          display: flex;
          flex-direction: column;
          height: 600px;
          padding: 0;
          overflow: visible;
        }
        .chat-messages-container {
          flex: 1;
          padding: 24px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 20px;
          background: rgba(13, 20, 38, 0.2);
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }
        .chat-bubble-row {
          display: flex;
          gap: 12px;
          max-width: 80%;
        }
        .chat-bubble-row.user {
          align-self: flex-end;
          flex-direction: row-reverse;
        }
        .chat-bubble-row.model {
          align-self: flex-start;
        }
        .coach-avatar-bubble {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: rgba(16, 185, 129, 0.15);
          border: 1px solid rgba(16, 185, 129, 0.25);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.2rem;
          flex-shrink: 0;
        }
        .chat-bubble {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-lg);
          padding: 14px 18px;
          font-size: 0.95rem;
          color: var(--text-primary);
          line-height: 1.5;
        }
        .chat-bubble-row.user .chat-bubble {
          background: rgba(14, 165, 233, 0.15);
          border-color: rgba(14, 165, 233, 0.25);
          border-top-right-radius: 4px;
        }
        .chat-bubble-row.model .chat-bubble {
          background: rgba(16, 185, 129, 0.08);
          border-color: rgba(16, 185, 129, 0.15);
          border-top-left-radius: 4px;
        }
        .chat-para {
          margin-bottom: 10px;
        }
        .chat-para:last-child {
          margin-bottom: 0;
        }
        .bullet-paragraph {
          background: rgba(0, 0, 0, 0.15);
          padding: 12px;
          border-radius: var(--radius-md);
          margin: 10px 0;
          font-size: 0.9rem;
        }
        .chat-presets-bar {
          display: flex;
          gap: 10px;
          padding: 16px 24px;
          overflow-x: auto;
          white-space: nowrap;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }
        .preset-btn {
          font-size: 0.8rem;
          padding: 8px 16px;
          border-radius: 20px;
          flex-shrink: 0;
        }
        .chat-input-row {
          display: flex;
          padding: 16px 24px;
          gap: 12px;
        }
        .chat-input {
          flex: 1;
        }
        .send-btn {
          padding: 0 24px;
        }
        
        /* Loading animation dots */
        .loading-bubble {
          display: flex;
          gap: 6px;
          align-items: center;
          padding: 16px 22px;
        }
        .typing-dot {
          width: 8px;
          height: 8px;
          background-color: var(--accent-emerald);
          border-radius: 50%;
          animation: bounce 1.4s infinite ease-in-out both;
        }
        .typing-dot:nth-child(1) { animation-delay: -0.32s; }
        .typing-dot:nth-child(2) { animation-delay: -0.16s; }
        
        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0); }
          40% { transform: scale(1.0); }
        }
      `}</style>
    </div>
  );
};

export default Coach;
