import React, { useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';

// Register all Chart.js components
Chart.register(...registerables);

/**
 * CarbonChart - Reusable wrapper for Chart.js
 * @param {string} type - 'line' | 'doughnut' | 'bar'
 * @param {Object} data - Chart.js data object
 * @param {Object} options - Custom Chart.js options overrides
 * @param {string} height - Height of canvas container (e.g. '300px')
 */
const CarbonChart = ({ type = 'bar', data, options = {}, height = '280px' }) => {
  const canvasRef = useRef(null);
  const chartInstanceRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    // Destroy existing instance if active
    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
    }

    const ctx = canvasRef.current.getContext('2d');
    
    // Core dark-theme chart configuration options
    const defaultOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            color: '#e2e8f0', // var(--text-secondary)
            font: {
              family: 'Inter, sans-serif',
              size: 11,
              weight: '500'
            }
          }
        },
        tooltip: {
          backgroundColor: 'rgba(13, 20, 38, 0.95)',
          titleColor: '#f8fafc',
          bodyColor: '#e2e8f0',
          borderColor: 'rgba(16, 185, 129, 0.2)',
          borderWidth: 1,
          padding: 10,
          displayColors: true,
          cornerRadius: 8
        }
      },
      scales: type !== 'doughnut' && type !== 'pie' ? {
        x: {
          grid: {
            color: 'rgba(255, 255, 255, 0.05)'
          },
          ticks: {
            color: '#94a3b8', // var(--text-muted)
            font: {
              family: 'Inter, sans-serif'
            }
          }
        },
        y: {
          grid: {
            color: 'rgba(255, 255, 255, 0.05)'
          },
          ticks: {
            color: '#94a3b8',
            font: {
              family: 'Inter, sans-serif'
            }
          }
        }
      } : {}
    };

    // Deep merge configurations
    const mergedOptions = {
      ...defaultOptions,
      ...options,
      plugins: {
        ...defaultOptions.plugins,
        ...options.plugins,
        legend: {
          ...defaultOptions.plugins.legend,
          ...options.plugins?.legend
        },
        tooltip: {
          ...defaultOptions.plugins.tooltip,
          ...options.plugins?.tooltip
        }
      },
      scales: type !== 'doughnut' && type !== 'pie' ? {
        x: {
          ...defaultOptions.scales.x,
          ...options.scales?.x
        },
        y: {
          ...defaultOptions.scales.y,
          ...options.scales?.y
        }
      } : {}
    };

    // Instantiate new Chart
    chartInstanceRef.current = new Chart(ctx, {
      type,
      data,
      options: mergedOptions
    });

    // Cleanup on unmount
    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
    };
  }, [type, data, options]);

  return (
    <div style={{ position: 'relative', width: '100%', height }}>
      <canvas ref={canvasRef} aria-label="Interactive Carbon Data Chart" role="img"></canvas>
    </div>
  );
};

export default CarbonChart;
