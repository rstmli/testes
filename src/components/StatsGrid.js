import React, { useEffect, useState } from 'react';
import { useFruit } from '../context/FruitContext';

const StatsGrid = () => {
  const { totalFruits } = useFruit();
  const [animatedTotal, setAnimatedTotal] = useState(0);

  // Animate counter
  useEffect(() => {
    if (totalFruits === animatedTotal) return;

    const increment = totalFruits > animatedTotal ? 1 : -1;
    const duration = 1000;
    const steps = Math.abs(totalFruits - animatedTotal);
    const stepDuration = duration / steps;

    if (steps === 0) return;

    let currentValue = animatedTotal;
    const timer = setInterval(() => {
      currentValue += increment;
      setAnimatedTotal(currentValue);

      if (currentValue === totalFruits) {
        clearInterval(timer);
      }
    }, stepDuration);

    return () => clearInterval(timer);
  }, [totalFruits, animatedTotal]);

  const stats = [
    {
      id: 'total',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M20 7h-9"/>
          <path d="M14 17H5"/>
          <circle cx="17" cy="17" r="3"/>
          <circle cx="7" cy="7" r="3"/>
        </svg>
      ),
      number: animatedTotal,
      label: 'Total Items'
    },
    {
      id: 'health',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="22,12 18,12 15,21 9,3 6,12 2,12"/>
        </svg>
      ),
      number: '98.5%',
      label: 'System Health'
    },
    {
      id: 'uptime',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
        </svg>
      ),
      number: '24/7',
      label: 'Uptime'
    }
  ];

  return (
    <div className="stats-grid">
      {stats.map((stat) => (
        <div key={stat.id} className="stat-card">
          <div className="stat-icon">
            {stat.icon}
          </div>
          <div className="stat-content">
            <h3 className="stat-number">{stat.number}</h3>
            <p className="stat-label">{stat.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsGrid;