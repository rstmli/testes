import React, { useState } from 'react';
import { useFruitData } from '../hooks/useFruitData';

const InventoryItem = ({ fruit, index }) => {
  const fruitData = useFruitData(fruit);
  const [isHovered, setIsHovered] = useState(false);

  const handleEdit = () => {
    // Edit functionality - could open a modal
    console.log(`Editing fruit: ${fruit}`);
    alert(`Edit functionality for "${fruit}" - Coming soon!`);
  };

  const handleDelete = () => {
    // Delete functionality - would call delete API
    if (window.confirm(`Are you sure you want to delete "${fruit}"?`)) {
      console.log(`Deleting fruit: ${fruit}`);
      alert(`Delete functionality for "${fruit}" - Coming soon!`);
    }
  };

  const getTimeAgo = () => {
    const timeOptions = ['2 min ago', '5 min ago', '1 hour ago', '3 hours ago', 'Today', 'Yesterday'];
    return timeOptions[Math.floor(Math.random() * timeOptions.length)];
  };

  return (
    <div 
      className="inventory-item"
      style={{ animationDelay: `${index * 0.1}s` }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="item-header">
        <div 
          className="item-icon" 
          style={{ background: fruitData.gradient }}
        >
          {fruitData.emoji}
        </div>
        <div className="item-actions">
          <button 
            className="action-btn" 
            title="Edit" 
            onClick={handleEdit}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
          </button>
          <button 
            className="action-btn delete-btn" 
            title="Delete" 
            onClick={handleDelete}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="3,6 5,6 21,6"/>
              <path d="M19,6v14a2,2 0 0,1 -2,2H7a2,2 0 0,1 -2,-2V6m3,0V4a2,2 0 0,1 2,-2h4a2,2 0 0,1 2,2v2"/>
            </svg>
          </button>
        </div>
      </div>
      <div className="item-content">
        <div className="item-name">{fruit}</div>
        <div className="item-category">{fruitData.category}</div>
        <div className="item-stats">
          <div className="stat-item">
            <span className="stat-label">Added</span>
            <span className="stat-value">{getTimeAgo()}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Status</span>
            <span className={`stat-badge ${fruitData.status}`}>
              {fruitData.statusText}
            </span>
          </div>
        </div>
      </div>
      <div className="item-footer">
        <div className="popularity-bar">
          <div 
            className="popularity-fill" 
            style={{ width: `${fruitData.popularity}%` }}
          ></div>
        </div>
        <span className="popularity-text">{fruitData.popularity}% Popular</span>
      </div>
    </div>
  );
};

export default InventoryItem;