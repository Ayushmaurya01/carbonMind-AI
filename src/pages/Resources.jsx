import React, { useState } from 'react';
import GlassCard from '../components/GlassCard';

const Resources = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  const categories = [
    { id: 'all', label: 'All Categories' },
    { id: 'energy', label: 'Energy Efficiency ⚡' },
    { id: 'transport', label: 'Green Travel 🚗' },
    { id: 'food', label: 'Plant-Based Diet 🍲' },
    { id: 'waste', label: 'Waste & Recycling 🗑️' }
  ];

  const articles = [
    {
      id: 1,
      category: 'energy',
      title: 'Taming the Phantom: Combatting Vampire Energy Draw',
      summary: 'Nearly 10% of home utility bills are attributed to standby appliances. Discover how smart power strips can eliminate this waste.',
      content: 'Standby power, also known as phantom load or vampire draw, refers to the electricity consumed by electronic devices while they are switched off or on standby. Major culprits include smart TVs, game consoles, phone chargers, and desktop computers. Swapping to smart power strips or unplugging devices manually when not in use can cut your monthly electricity bills and keep carbon out of the atmosphere.',
      link: 'https://www.energy.gov/energysaver/articles/vampire-power-how-plugged-devices-drain-energy'
    },
    {
      id: 2,
      category: 'transport',
      title: 'The Active Commuting Guide: Health & Savings Combined',
      summary: 'Swapping short vehicle trips for walking or cycling is the single fastest way to lower your individual transport footprint.',
      content: 'Short automobile trips are uniquely carbon-intensive because engines emit more pollutants when warming up. Swapping journeys under 2 miles for a bicycle ride or walk prevents local air pollution and trims your transport footprint. Plus, active commuting reduces cardiovascular risks and triggers endorphins to keep you motivated throughout the day.',
      link: 'https://www.activecommute.org'
    },
    {
      id: 3,
      category: 'food',
      title: 'Eating for the Planet: The Science of Low-Impact Diets',
      summary: 'Not all foods are created equal. Discover how animal agriculture impacts global ecosystems and how going plant-forward helps.',
      content: 'Food production accounts for over a quarter of global greenhouse gas emissions. Ruminant livestock like beef and lamb require high quantities of feed, land, and water, emitting high amounts of methane in the process. Shifting to plant proteins (lentils, beans, tofu) even a few days a week substantially reduces soil degradation, deforestation, and carbon outputs.',
      link: 'https://ourworldindata.org/environmental-impacts-of-food'
    },
    {
      id: 4,
      category: 'waste',
      title: 'Demystifying Composting: Soil Health from Food Scraps',
      summary: 'Food waste rotting in municipal landfills generates methane. Composting turns organic material into nutrient-dense fertilizer.',
      content: 'When organic food scraps are buried in deep landfills, they rot anaerobically (without oxygen), producing methane gas—a greenhouse gas 28 times more potent than carbon dioxide. Composting allows waste to decompose aerobically, turning food scraps into valuable fertilizer that enriches garden soil and helps capture atmospheric carbon.',
      link: 'https://www.epa.gov/recycle/composting-home'
    },
    {
      id: 5,
      category: 'energy',
      title: 'Cold-Water Laundry: Save Energy and Protect Fabrics',
      summary: 'Heating water accounts for 90% of a washing machine\'s energy consumption. Washing in cold water cuts emissions instantly.',
      content: 'Washing clothes on cold cycles prevents thermal stress on fabrics, reducing color fading and microplastic shedding. Since heating the water makes up almost all laundry energy requirements, shifting wash temperatures to 60°F or less saves an estimated 75 kg CO2e per household annually.',
      link: 'https://www.energystar.gov/products/appliances/clothes_washers'
    }
  ];

  // Filtering logic
  const filteredArticles = articles.filter(art => {
    const matchesCategory = activeCategory === 'all' || art.category === activeCategory;
    const matchesSearch = art.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          art.summary.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="resources-container animate-slide-in">
      <header className="resources-header">
        <h1>Sustainability Resource Center</h1>
        <p>Browse educational articles, quick energy guides, and practical lifestyle adjustments to lower emissions.</p>
      </header>

      {/* Search & Category filter panel */}
      <div className="search-filter-layout">
        <input 
          type="text" 
          placeholder="Search articles (e.g. vampire, laundry, compost)..." 
          className="form-input search-bar"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Search articles"
        />

        <div className="categories-row-scroll">
          {categories.map(cat => (
            <button 
              key={cat.id} 
              className={`btn ${activeCategory === cat.id ? 'btn-primary' : 'btn-glass'}`}
              onClick={() => setActiveCategory(cat.id)}
              aria-label={`Show ${cat.label}`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid listing */}
      <div className="articles-grid">
        {filteredArticles.length === 0 ? (
          <div className="no-articles-callout w-100">
            <p>No guides match your search terms or category selection. Try general keywords like "energy" or "commute".</p>
          </div>
        ) : (
          filteredArticles.map(art => (
            <GlassCard key={art.id} hoverable={true} className="article-card">
              <span className="article-category-badge">{art.category.toUpperCase()}</span>
              <h3>{art.title}</h3>
              <p className="article-summary">{art.summary}</p>
              
              <div className="expanded-content">
                <p>{art.content}</p>
              </div>

              <a 
                href={art.link} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="btn btn-glass btn-xs read-more-btn"
              >
                External Reference Link &rarr;
              </a>
            </GlassCard>
          ))
        )}
      </div>

      <style>{`
        .resources-container {
          max-width: 1000px;
          margin: 0 auto;
          padding: 40px 24px;
        }
        .resources-header {
          text-align: center;
          margin-bottom: 40px;
        }
        .resources-header h1 {
          font-size: 2.2rem;
          margin-bottom: 10px;
        }
        .resources-header p {
          color: var(--text-secondary);
        }
        .search-filter-layout {
          display: flex;
          flex-direction: column;
          gap: 20px;
          margin-bottom: 40px;
        }
        .search-bar {
          padding: 16px 20px;
          font-size: 1.05rem;
        }
        .categories-row-scroll {
          display: flex;
          gap: 12px;
          overflow-x: auto;
          padding-bottom: 4px;
          white-space: nowrap;
        }
        .categories-row-scroll button {
          flex-shrink: 0;
          font-size: 0.85rem;
          padding: 10px 18px;
          border-radius: 20px;
        }
        .articles-grid {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        .article-card {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 12px;
          text-align: left;
        }
        .article-category-badge {
          font-size: 0.65rem;
          font-weight: 800;
          background: rgba(14, 165, 233, 0.1);
          color: var(--accent-sky);
          border: 1px solid rgba(14, 165, 233, 0.2);
          padding: 3px 10px;
          border-radius: 20px;
          letter-spacing: 0.05em;
        }
        .article-card h3 {
          font-size: 1.35rem;
          color: var(--text-primary);
        }
        .article-summary {
          font-weight: 500;
          color: var(--text-secondary);
          font-size: 0.95rem;
        }
        .expanded-content {
          font-size: 0.9rem;
          color: var(--text-secondary);
          line-height: 1.6;
          border-left: 2px solid var(--accent-emerald);
          padding-left: 16px;
          margin: 6px 0;
        }
        .read-more-btn {
          margin-top: 6px;
        }
        .no-articles-callout {
          text-align: center;
          padding: 40px;
          background: rgba(255,255,255,0.01);
          border: 1px dashed var(--glass-border);
          border-radius: var(--radius-lg);
          color: var(--text-muted);
        }
      `}</style>
    </div>
  );
};

export default Resources;
