import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Members from './pages/Members';
import Donations from './pages/Donations';
import Rankings from './pages/Rankings';
import Welfare from './pages/Welfare';

export default function App() {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <div className="geo-pattern" />
      <Sidebar />
      <main style={{ flex: 1, padding: '32px 36px', overflowX: 'hidden', minWidth: 0 }}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/members" element={<Members />} />
          <Route path="/donations" element={<Donations />} />
          <Route path="/rankings" element={<Rankings />} />
          <Route path="/welfare" element={<Welfare />} />
        </Routes>
      </main>
    </div>
  );
}
