import React, { useState } from 'react';

const TopBar = () => {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <header className="topbar">
      <div className="topbar-left">
        <h1 className="page-title">Fruit Management Dashboard</h1>
        <p className="page-subtitle">Manage your inventory efficiently</p>
      </div>
      <div className="topbar-right">
        <div className="search-box">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/>
            <path d="m21 21-4.35-4.35"/>
          </svg>
          <input 
            type="text" 
            placeholder="Search..." 
            className="search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="user-menu">
          <div className="user-avatar">
            <span>AD</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default TopBar;