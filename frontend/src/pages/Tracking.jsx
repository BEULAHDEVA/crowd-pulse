// =============================================================
// Live Tracking Page
// =============================================================

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  Navigation,
  Clock,
  MapPin,
  Truck,
  Building2,
  ArrowRight,
  Radio,
  Zap,
} from 'lucide-react';
import { useEmergency } from '../data/emergencyStore';
import { EMERGENCY_TYPES } from '../data/mockData';
import LiveMap from '../components/LiveMap';
import './Tracking.css';

export default function Tracking() {
  const { state } = useEmergency();
  const { emergencies, ambulances, hospitals } = state;
  const [selectedCase, setSelectedCase] = useState(null);
  const [simTime, setSimTime] = useState(0);

  const activeCases = emergencies.filter((e) => e.status !== 'resolved');

  useEffect(() => {
    const interval = setInterval(() => {
      setSimTime((t) => t + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const selected = selectedCase
    ? emergencies.find((e) => e.id === selectedCase)
    : activeCases[0];

  const assignedAmb = selected?.assignedAmbulance
    ? ambulances.find((a) => a.id === selected.assignedAmbulance)
    : null;

  const assignedHosp = selected?.assignedHospital
    ? hospitals.find((h) => h.id === selected.assignedHospital)
    : null;

  return (
    <motion.div
      className="tracking-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="tracking-header">
        <h1>
          <Activity size={28} style={{ color: 'var(--color-cyan)' }} />
          Live Tracking
        </h1>
        <p>Track ambulance movements and emergency responses in real-time</p>
      </div>

      <div className="tracking-layout">
        {/* Map */}
        <div className="tracking-map glass-card">
          <div className="section-header">
            <h3><MapPin size={18} /> Real-Time Map</h3>
            <div className="tracking-live-badge">
              <Radio size={12} />
              <span>LIVE</span>
              <span className="tracking-timer">{Math.floor(simTime / 60)}:{(simTime % 60).toString().padStart(2, '0')}</span>
            </div>
          </div>
          <div className="tracking-map-container">
            <LiveMap
              emergencies={activeCases}
              ambulances={ambulances}
              hospitals={hospitals}
            />
          </div>
        </div>

        {/* Sidebar */}
        <div className="tracking-sidebar">
          {/* Case Selector */}
          <div className="tracking-cases glass-card">
            <h3>Active Cases</h3>
            <div className="case-list">
              {activeCases.map((em) => {
                const typeInfo = EMERGENCY_TYPES.find((t) => t.id === em.type);
                return (
                  <div
                    key={em.id}
                    className={`case-item ${selected?.id === em.id ? 'selected' : ''}`}
                    onClick={() => setSelectedCase(em.id)}
                  >
                    <span className="case-emoji">{typeInfo?.icon}</span>
                    <div className="case-info">
                      <span className="case-id">{em.id}</span>
                      <span className="case-type">{typeInfo?.label}</span>
                    </div>
                    <span className={`badge ${em.severity === 'critical' ? 'badge-danger' : 'badge-warning'}`}>
                      {em.status}
                    </span>
                  </div>
                );
              })}
              {activeCases.length === 0 && (
                <div className="empty-state" style={{ padding: '32px' }}>
                  <Radio size={28} />
                  <p>No active cases</p>
                </div>
              )}
            </div>
          </div>

          {/* Case Details */}
          {selected && (
            <motion.div
              className="case-details glass-card"
              key={selected.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h3>Case Details</h3>

              {/* Progress Steps */}
              <div className="tracking-progress">
                <div className={`progress-step ${selected.status !== 'pending' ? 'done' : 'current'}`}>
                  <div className="progress-dot" />
                  <span>Reported</span>
                </div>
                <div className="progress-line" />
                <div className={`progress-step ${selected.status === 'dispatched' || selected.status === 'en-route' ? 'done' : selected.status === 'dispatched' ? 'current' : ''}`}>
                  <div className="progress-dot" />
                  <span>Dispatched</span>
                </div>
                <div className="progress-line" />
                <div className={`progress-step ${selected.status === 'en-route' ? 'current' : ''}`}>
                  <div className="progress-dot" />
                  <span>En Route</span>
                </div>
                <div className="progress-line" />
                <div className={`progress-step ${selected.status === 'resolved' ? 'done' : ''}`}>
                  <div className="progress-dot" />
                  <span>Resolved</span>
                </div>
              </div>

              {/* Route Info */}
              <div className="route-info">
                <div className="route-point">
                  <MapPin size={16} className="route-icon-danger" />
                  <div>
                    <span className="route-label">Incident Location</span>
                    <span className="route-address">{selected.address || `${selected.lat}, ${selected.lng}`}</span>
                  </div>
                </div>
                <div className="route-arrow">
                  <ArrowRight size={16} />
                </div>
                {assignedHosp && (
                  <div className="route-point">
                    <Building2 size={16} className="route-icon-success" />
                    <div>
                      <span className="route-label">Destination</span>
                      <span className="route-address">{assignedHosp.name}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Ambulance Info */}
              {assignedAmb && (
                <div className="assigned-unit">
                  <Truck size={16} />
                  <div>
                    <span className="unit-name">{assignedAmb.vehicleNumber}</span>
                    <span className="unit-detail">{assignedAmb.driverName} • {assignedAmb.type}</span>
                  </div>
                  {selected.eta && (
                    <span className="unit-eta">
                      <Clock size={12} /> {selected.eta}
                    </span>
                  )}
                </div>
              )}

              {/* AI Analysis */}
              {selected.aiAnalysis && (
                <div className="tracking-ai">
                  <Zap size={14} />
                  <span>
                    Score: {selected.aiAnalysis.severityScore}/10 •{' '}
                    {selected.aiAnalysis.priorityLevel} •{' '}
                    {selected.aiAnalysis.recommendedAction?.slice(0, 60)}
                  </span>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
