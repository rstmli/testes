import React from 'react';
import StatsGrid from './StatsGrid';
import AddFruitPanel from './AddFruitPanel';
import InventoryPanel from './InventoryPanel';

const Dashboard = () => {
  return (
    <main className="dashboard-content">
      <StatsGrid />
      <div className="content-grid">
        <AddFruitPanel />
        <InventoryPanel />
      </div>
    </main>
  );
};

export default Dashboard;