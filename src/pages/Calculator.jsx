import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext';
import GlassCard from '../components/GlassCard';

const Calculator = () => {
  const { addRecord } = useAppData();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);

  // Form states
  const [transportDistance, setTransportDistance] = useState(150); // miles/km per week
  const [transportType, setTransportType] = useState('medium-car');
  const [electricityKwh, setElectricityKwh] = useState(250); // kWh per month
  const [waterGallons, setWaterGallons] = useState(60); // gallons per day
  const [foodPreference, setFoodPreference] = useState('omnivore');
  const [wasteFrequency, setWasteFrequency] = useState('medium');

  const stepsList = [
    { num: 1, title: 'Transport', icon: '🚗' },
    { num: 2, title: 'Electricity', icon: '⚡' },
    { num: 3, title: 'Water', icon: '💧' },
    { num: 4, title: 'Diet', icon: '🍲' },
    { num: 5, title: 'Waste', icon: '🗑️' }
  ];

  const handleNext = () => {
    if (step < 5) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const inputs = {
        transportDistance: Number(transportDistance),
        transportType,
        electricityKwh: Number(electricityKwh),
        waterGallons: Number(waterGallons),
        foodPreference,
        wasteFrequency
      };
      
      const record = await addRecord(inputs);
      setResults(record);
      setStep(6); // Show results view
    } catch (error) {
      console.error("Submit calculation failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStepProgressWidth = () => {
    return `${((step - 1) / 4) * 100}%`;
  };

  return (
    <div className="calculator-container animate-slide-in">
      <header className="calculator-header">
        <h1>Carbon Footprint Calculator</h1>
        <p>Calculate your monthly ecological footprint by answering a few quick questions about your lifestyle.</p>
      </header>

      {/* Progress steps */}
      {step <= 5 && (
        <div className="calculator-progress-bar">
          <div className="progress-track-line">
            <div className="progress-track-line-fill" style={{ width: getStepProgressWidth() }}></div>
          </div>
          <div className="progress-steps-row">
            {stepsList.map(s => (
              <button 
                key={s.num} 
                className={`step-bubble ${step === s.num ? 'active' : (step > s.num ? 'completed' : '')}`}
                onClick={() => step > s.num && setStep(s.num)}
                disabled={step <= s.num}
                aria-label={`Go to step ${s.num}: ${s.title}`}
              >
                <span className="step-icon">{s.icon}</span>
                <span className="step-label">{s.title}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="calculator-form">
        {/* Step 1: Transport */}
        {step === 1 && (
          <GlassCard className="form-step-card animate-slide-in">
            <h2>Step 1: Transportation Habits</h2>
            <p className="step-description">Calculate the carbon footprint of your weekly travels, commuting, and long trips.</p>
            
            <div className="form-group">
              <label className="form-label" htmlFor="commute-slider">
                Weekly Travel Distance: <span className="highlight-val">{transportDistance} miles</span>
              </label>
              <input 
                id="commute-slider"
                type="range" 
                min="0" 
                max="800" 
                step="10"
                className="form-input-slider" 
                value={transportDistance} 
                onChange={(e) => setTransportDistance(e.target.value)}
              />
              <div className="slider-limits">
                <span>0 miles</span>
                <span>400 miles</span>
                <span>800 miles</span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="vehicle-select">Primary Transit Mode</label>
              <select 
                id="vehicle-select"
                className="form-input" 
                value={transportType} 
                onChange={(e) => setTransportType(e.target.value)}
              >
                <option value="electric-car">Electric Vehicle (EV)</option>
                <option value="compact-car">Hybrid / Compact Gas Car</option>
                <option value="medium-car">Mid-size Sedan / SUV</option>
                <option value="large-car">Truck / Large SUV</option>
                <option value="transit">Public Bus / Train Commute</option>
                <option value="active">Cycling / Walking (Zero Emission)</option>
              </select>
            </div>

            <div className="step-actions">
              <div></div>
              <button type="button" className="btn btn-primary" onClick={handleNext}>
                Next Step &rarr;
              </button>
            </div>
          </GlassCard>
        )}

        {/* Step 2: Electricity */}
        {step === 2 && (
          <GlassCard className="form-step-card animate-slide-in">
            <h2>Step 2: Home Electricity</h2>
            <p className="step-description">Estimate your home's monthly electrical draw. Power grid fuel sources heavily impact carbon intensity.</p>

            <div className="form-group">
              <label className="form-label" htmlFor="electric-slider">
                Monthly Utility Consumption: <span className="highlight-val">{electricityKwh} kWh</span>
              </label>
              <input 
                id="electric-slider"
                type="range" 
                min="50" 
                max="1000" 
                step="25"
                className="form-input-slider" 
                value={electricityKwh} 
                onChange={(e) => setElectricityKwh(e.target.value)}
              />
              <div className="slider-limits">
                <span>50 kWh</span>
                <span>500 kWh</span>
                <span>1000 kWh</span>
              </div>
            </div>
            
            <div className="eco-tip-callout">
              <span>💡</span>
              <p>An average utility bill in the US accounts for roughly **350 kg CO2e** of monthly greenhouse gas emissions.</p>
            </div>

            <div className="step-actions">
              <button type="button" className="btn btn-glass" onClick={handleBack}>
                &larr; Back
              </button>
              <button type="button" className="btn btn-primary" onClick={handleNext}>
                Next Step &rarr;
              </button>
            </div>
          </GlassCard>
        )}

        {/* Step 3: Water */}
        {step === 3 && (
          <GlassCard className="form-step-card animate-slide-in">
            <h2>Step 3: Water Consumption</h2>
            <p className="step-description">Showers, laundry, dishwashers, and heating water expend high amounts of processing and energy.</p>

            <div className="form-group">
              <label className="form-label" htmlFor="water-slider">
                Daily Average Usage: <span className="highlight-val">{waterGallons} Gallons</span>
              </label>
              <input 
                id="water-slider"
                type="range" 
                min="10" 
                max="200" 
                step="5"
                className="form-input-slider" 
                value={waterGallons} 
                onChange={(e) => setWaterGallons(e.target.value)}
              />
              <div className="slider-limits">
                <span>10 Gal</span>
                <span>100 Gal</span>
                <span>200 Gal</span>
              </div>
            </div>

            <div className="eco-tip-callout">
              <span>💧</span>
              <p>Shortening showers to 5 minutes saves up to 15 gallons of hot water, cutting both water and boiler heating emissions.</p>
            </div>

            <div className="step-actions">
              <button type="button" className="btn btn-glass" onClick={handleBack}>
                &larr; Back
              </button>
              <button type="button" className="btn btn-primary" onClick={handleNext}>
                Next Step &rarr;
              </button>
            </div>
          </GlassCard>
        )}

        {/* Step 4: Food */}
        {step === 4 && (
          <GlassCard className="form-step-card animate-slide-in">
            <h2>Step 4: Dietary Preferences</h2>
            <p className="step-description">Agriculture and long-haul food transport accounts for nearly 26% of global carbon emissions.</p>

            <div className="form-group">
              <label className="form-label" htmlFor="diet-select">Diet Category</label>
              <select 
                id="diet-select"
                className="form-input" 
                value={foodPreference} 
                onChange={(e) => setFoodPreference(e.target.value)}
              >
                <option value="heavy-meat">Heavy Meat Eater (Red meat daily)</option>
                <option value="omnivore">Average Omnivore (Poultry/beef occasionally)</option>
                <option value="fish">Pescatarian (Seafood + plant-based)</option>
                <option value="vegetarian">Vegetarian (No meat, dairy/eggs included)</option>
                <option value="vegan">Vegan (100% Plant-based diet)</option>
              </select>
            </div>

            <div className="eco-tip-callout">
              <span>🍲</span>
              <p>Red meats (beef and lamb) produce up to **10x more emissions** per serving compared to chicken or plant proteins like legumes.</p>
            </div>

            <div className="step-actions">
              <button type="button" className="btn btn-glass" onClick={handleBack}>
                &larr; Back
              </button>
              <button type="button" className="btn btn-primary" onClick={handleNext}>
                Next Step &rarr;
              </button>
            </div>
          </GlassCard>
        )}

        {/* Step 5: Waste */}
        {step === 5 && (
          <GlassCard className="form-step-card animate-slide-in">
            <h2>Step 5: Waste Generation</h2>
            <p className="step-description">Determine landfill emissions and raw materials production factors by assessing recycling practices.</p>

            <div className="form-group">
              <label className="form-label" htmlFor="waste-select">Trash Disposal frequency</label>
              <select 
                id="waste-select"
                className="form-input" 
                value={wasteFrequency} 
                onChange={(e) => setWasteFrequency(e.target.value)}
              >
                <option value="high">High waste (Multiple garbage bags, minimal recycling)</option>
                <option value="medium">Standard (One standard garbage bag weekly, recycle bottles/paper)</option>
                <option value="low">Committed (Active recycling + composting, low trash volume)</option>
                <option value="none">Zero Waste goals (Compost everything, refill containers, no single-use)</option>
              </select>
            </div>

            <div className="step-actions">
              <button type="button" className="btn btn-glass" onClick={handleBack}>
                &larr; Back
              </button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Calculating...' : 'Submit & Calculate! 🌱'}
              </button>
            </div>
          </GlassCard>
        )}

        {/* Step 6: Results State */}
        {step === 6 && results && (
          <div className="results-wrapper animate-slide-in">
            <GlassCard className="results-card">
              <span className="results-congrats-icon" aria-hidden="true">🎉</span>
              <h2>Your Carbon Calculation Results</h2>
              <p className="results-subtitle">We compiled your responses. Here is your monthly carbon footprint breakdown.</p>
              
              <div className="total-score-badge-box">
                <div className="results-total-metric">
                  <span className="total-metric-lbl">Total Carbon Footprint</span>
                  <span className="total-metric-val">{results.total} kg</span>
                  <span className="total-metric-unit">CO2e / Month</span>
                </div>
                <div className="results-score-metric">
                  <span className="total-metric-lbl">Eco Score</span>
                  <span className="total-metric-val text-sky">{results.score}</span>
                  <span className="total-metric-unit">Points</span>
                </div>
              </div>

              <div className="results-breakdown-list">
                <h3>Detailed Sector Breakdown</h3>
                <div className="breakdown-item">
                  <span className="breakdown-lbl">🚗 Transportation</span>
                  <span className="breakdown-val">{results.transport} kg CO2e</span>
                </div>
                <div className="breakdown-item">
                  <span className="breakdown-lbl">⚡ Electricity & Grid</span>
                  <span className="breakdown-val">{results.electricity} kg CO2e</span>
                </div>
                <div className="breakdown-item">
                  <span className="breakdown-lbl">💧 Water Systems</span>
                  <span className="breakdown-val">{results.water} kg CO2e</span>
                </div>
                <div className="breakdown-item">
                  <span className="breakdown-lbl">🍲 Food Production</span>
                  <span className="breakdown-val">{results.food} kg CO2e</span>
                </div>
                <div className="breakdown-item">
                  <span className="breakdown-lbl">🗑️ Trash & Waste</span>
                  <span className="breakdown-val">{results.waste} kg CO2e</span>
                </div>
              </div>

              <div className="results-actions">
                <button type="button" className="btn btn-primary" onClick={() => navigate('/dashboard')}>
                  Go to Dashboard ⚡
                </button>
                <button type="button" className="btn btn-glass" onClick={() => setStep(1)}>
                  Recalculate
                </button>
              </div>
            </GlassCard>
          </div>
        )}
      </form>

      <style>{`
        .calculator-container {
          max-width: 700px;
          margin: 0 auto;
          padding: 40px 24px;
        }
        .calculator-header {
          text-align: center;
          margin-bottom: 40px;
        }
        .calculator-header h1 {
          font-size: 2.2rem;
          margin-bottom: 10px;
        }
        .calculator-header p {
          color: var(--text-secondary);
        }
        .calculator-progress-bar {
          position: relative;
          margin-bottom: 50px;
          padding: 0 10px;
        }
        .progress-track-line {
          position: absolute;
          top: 20px;
          left: 40px;
          right: 40px;
          height: 3px;
          background: rgba(255, 255, 255, 0.05);
          z-index: 1;
        }
        .progress-track-line-fill {
          height: 100%;
          background: var(--accent-emerald);
          transition: width var(--transition-normal);
        }
        .progress-steps-row {
          display: flex;
          justify-content: space-between;
          position: relative;
          z-index: 2;
        }
        .step-bubble {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          background: none;
        }
        .step-icon {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: var(--bg-panel);
          border: 2px solid var(--glass-border);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.25rem;
          transition: all var(--transition-normal);
        }
        .step-label {
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--text-muted);
          transition: color var(--transition-normal);
        }
        .step-bubble.active .step-icon {
          border-color: var(--accent-sky);
          box-shadow: 0 0 15px rgba(14, 165, 233, 0.3);
          transform: scale(1.15);
        }
        .step-bubble.active .step-label {
          color: var(--text-primary);
        }
        .step-bubble.completed .step-icon {
          border-color: var(--accent-emerald);
          background: rgba(16, 185, 129, 0.1);
        }
        .step-bubble.completed .step-label {
          color: var(--accent-emerald);
        }
        .form-step-card {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        .step-description {
          color: var(--text-secondary);
          font-size: 0.95rem;
          margin-top: -12px;
          line-height: 1.5;
        }
        .form-input-slider {
          -webkit-appearance: none;
          width: 100%;
          height: 6px;
          border-radius: 5px;
          background: rgba(255, 255, 255, 0.1);
          outline: none;
          margin: 16px 0;
        }
        .form-input-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: var(--accent-emerald);
          cursor: pointer;
          transition: transform var(--transition-fast);
          box-shadow: 0 0 10px rgba(16, 185, 129, 0.5);
        }
        .form-input-slider::-webkit-slider-thumb:hover {
          transform: scale(1.2);
        }
        .highlight-val {
          color: var(--accent-sky);
          font-weight: 700;
        }
        .slider-limits {
          display: flex;
          justify-content: space-between;
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-top: -8px;
        }
        .eco-tip-callout {
          background: rgba(16, 185, 129, 0.05);
          border: 1px solid rgba(16, 185, 129, 0.15);
          border-radius: var(--radius-md);
          padding: 16px;
          display: flex;
          align-items: flex-start;
          gap: 12px;
          font-size: 0.85rem;
          color: var(--text-secondary);
        }
        .step-actions {
          display: flex;
          justify-content: space-between;
          margin-top: 10px;
        }
        .results-card {
          text-align: center;
          padding: 40px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 24px;
        }
        .results-congrats-icon {
          font-size: 3rem;
        }
        .results-subtitle {
          color: var(--text-secondary);
          margin-top: -12px;
        }
        .total-score-badge-box {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          width: 100%;
          max-width: 440px;
        }
        .results-total-metric, .results-score-metric {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.04);
          border-radius: var(--radius-lg);
          padding: 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .total-metric-lbl {
          font-size: 0.8rem;
          color: var(--text-muted);
          text-transform: uppercase;
        }
        .total-metric-val {
          font-size: 2.2rem;
          font-weight: 800;
          font-family: var(--font-headings);
          margin: 6px 0;
        }
        .total-metric-unit {
          font-size: 0.75rem;
          color: var(--text-secondary);
        }
        .results-breakdown-list {
          width: 100%;
          max-width: 440px;
          text-align: left;
          background: rgba(13, 20, 38, 0.3);
          padding: 20px;
          border-radius: var(--radius-lg);
          border: 1px solid var(--glass-border);
        }
        .results-breakdown-list h3 {
          font-size: 1.05rem;
          margin-bottom: 16px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          padding-bottom: 8px;
        }
        .breakdown-item {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          font-size: 0.9rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.02);
        }
        .breakdown-item:last-child {
          border-bottom: none;
        }
        .breakdown-lbl {
          color: var(--text-secondary);
        }
        .breakdown-val {
          font-weight: 600;
        }
        .results-actions {
          display: flex;
          gap: 16px;
          margin-top: 10px;
        }
      `}</style>
    </div>
  );
};

export default Calculator;
