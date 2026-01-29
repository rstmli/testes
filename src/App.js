import React from 'react';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Dashboard from './components/Dashboard';
import { FruitProvider } from './context/FruitContext';

function App() {
  return (
    <FruitProvider>
      <div className="app-layout">
        <Sidebar />
        <div className="main-wrapper">
          <TopBar />
          <Dashboard />
        </div>
      </div>
    </FruitProvider>
  );
}

export default App;