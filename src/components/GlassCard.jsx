import React from 'react';

/**
 * Reusable Glassmorphism Card Container
 * @param {boolean} hoverable - If true, enables slight translates and glowing borders on mouseover.
 * @param {string} className - Optional override class names.
 * @param {string} style - Inline styles.
 */
const GlassCard = ({ children, hoverable = false, className = '', style = {}, onClick = null }) => {
  const baseClass = hoverable ? 'glass-panel glass-panel-hover' : 'glass-panel';
  const combinedClass = `${baseClass} ${className}`.trim();

  return (
    <div 
      className={combinedClass} 
      style={style} 
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      } : undefined}
    >
      {children}
    </div>
  );
};

export default GlassCard;
