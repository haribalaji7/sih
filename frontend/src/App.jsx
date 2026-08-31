import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import DashboardPage from './pages/DashboardPage';
import AnalyzePage from './pages/AnalyzePage';
import BarrierHealthPage from './pages/BarrierHealthPage';
import IncidentLogPage from './pages/IncidentLogPage';
import ReportDetail from './pages/ReportDetail';
import './App.css';

function App() {
  const location = useLocation();
  return (
    <div className="app-container">
      <nav className="sidebar">
        <h2>SIF Engine</h2>
        <ul>
          <li><Link to="/" className={location.pathname === '/' ? 'active' : ''}>Dashboard</Link></li>
          <li><Link to="/analyze" className={location.pathname === '/analyze' ? 'active' : ''}>Analyze New</Link></li>
          <li><Link to="/barrier-health" className={location.pathname === '/barrier-health' ? 'active' : ''}>Barrier Health</Link></li>
          <li><Link to="/incident-log" className={location.pathname.startsWith('/incident-log') || location.pathname.startsWith('/reports') ? 'active' : ''}>Incident Log</Link></li>
        </ul>
      </nav>
      <main className="main-content">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/analyze" element={<AnalyzePage />} />
          <Route path="/barrier-health" element={<BarrierHealthPage />} />
          <Route path="/incident-log" element={<IncidentLogPage />} />
          <Route path="/reports/:id" element={<ReportDetail />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
