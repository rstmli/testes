import React, { useState, useEffect } from 'react';
import { useFruit } from '../context/FruitContext';
import InventoryItem from './InventoryItem';

const InventoryPanel = () => {
  const { fruits, loading, error, refreshFruits, totalFruits } = useFruit();
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Watch for changes in totalFruits to trigger re-render
  useEffect(() => {
    // This will cause the component to re-render when fruits change
  }, [fruits, totalFruits]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshFruits();
    
    // Keep spinning animation for a bit
    setTimeout(() => {
      setIsRefreshing(false);
    }, 500);
  };

  const handleExport = () => {
    // Export functionality - could generate CSV, PDF, etc.
    console.log('Export functionality - Coming soon!');
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading inventory...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="empty-state">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <h3>Failed to load inventory</h3>
          <p>Please check your connection and try again</p>
        </div>
      );
    }

    if (!fruits || fruits.length === 0) {
      return (
        <div className="empty-state">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M20 7h-9"/>
            <path d="M14 17H5"/>
            <circle cx="17" cy="17" r="3"/>
            <circle cx="7" cy="7" r="3"/>
          </svg>
          <h3>No items in inventory</h3>
          <p>Add your first fruit to get started</p>
        </div>
      );
    }

    return (
      <div className="inventory-grid">
        {fruits.map((fruit, index) => (
          <InventoryItem 
            key={`${fruit}-${index}-${totalFruits}`} 
            fruit={fruit} 
            index={index} 
          />
        ))}
      </div>
    );
  };

  return (
    <div className="panel inventory-panel">
      <div className="panel-header">
        <h2 className="panel-title">Current Inventory ({totalFruits})</h2>
        <div className="panel-actions">
          <button 
            className="btn-icon" 
            title="Refresh"
            onClick={handleRefresh}
            disabled={loading || isRefreshing}
          >
            <svg 
              width="16" 
              height="16" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2"
              style={{ 
                animation: (isRefreshing || loading) ? 'spin 1s linear infinite' : 'none' 
              }}
            >
              <polyline points="23,4 23,10 17,10"/>
              <polyline points="1,20 1,14 7,14"/>
              <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"/>
            </svg>
          </button>
          <button 
            className="btn-icon" 
            title="Export"
            onClick={handleExport}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7,10 12,15 17,10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
          </button>
        </div>
      </div>
      <div className="panel-body">
        <div className="inventory-container">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default InventoryPanel;