// =============================================================
// CrowdPulse App - Root Component
// =============================================================

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { EmergencyProvider } from './data/emergencyStore';
import Sidebar from './components/Sidebar';
import NotificationToast from './components/NotificationToast';
import Dashboard from './pages/Dashboard';
import ReportEmergency from './pages/ReportEmergency';
import DriverPanel from './pages/DriverPanel';
import HospitalDashboard from './pages/HospitalDashboard';
import Tracking from './pages/Tracking';
import Alerts from './pages/Alerts';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <EmergencyProvider>
        <div className="app-layout">
          <div className="grid-bg" />
          <Sidebar />
          <main className="app-main">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/report" element={<ReportEmergency />} />
              <Route path="/driver" element={<DriverPanel />} />
              <Route path="/hospitals" element={<HospitalDashboard />} />
              <Route path="/tracking" element={<Tracking />} />
              <Route path="/alerts" element={<Alerts />} />
            </Routes>
          </main>
          <NotificationToast />
        </div>
      </EmergencyProvider>
    </BrowserRouter>
  );
}

export default App;
