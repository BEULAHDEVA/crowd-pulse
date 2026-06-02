// =============================================================
// Driver Panel Page
// =============================================================

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Truck,
  Navigation,
  Phone,
  Clock,
  CheckCircle2,
  XCircle,
  MapPin,
  AlertTriangle,
  Fuel,
  Radio,
  Shield,
  Zap,
} from 'lucide-react';
import { useEmergency } from '../data/emergencyStore';
import { EMERGENCY_TYPES } from '../data/mockData';
import './DriverPanel.css';

export default function DriverPanel() {
  const { state, dispatch } = useEmergency();
  const { emergencies, ambulances } = state;
  const [selectedDriver, setSelectedDriver] = useState(ambulances[0]?.id);
  const [driverStatus, setDriverStatus] = useState('online');

  const currentAmbulance = ambulances.find((a) => a.id === selectedDriver);
  const pendingRequests = emergencies.filter(
    (e) => e.status === 'pending' || (e.status === 'dispatched' && e.assignedAmbulance === selectedDriver)
  );

  const activeRequest = emergencies.find(
    (e) => e.assignedAmbulance === selectedDriver && (e.status === 'dispatched' || e.status === 'en-route')
  );

  function handleAccept(emergency) {
    dispatch({
      type: 'ACCEPT_DRIVER_REQUEST',
      payload: { ambulanceId: selectedDriver, emergencyId: emergency.id },
    });
  }

  function handleResolve(emergency) {
    dispatch({
      type: 'UPDATE_EMERGENCY_STATUS',
      payload: { id: emergency.id, status: 'resolved' },
    });
  }

  return (
    <motion.div
      className="driver-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="driver-header">
        <h1>
          <Truck size={28} className="header-icon-info" />
          Driver Panel
        </h1>
        <p>Real-time emergency alerts and navigation for ambulance drivers</p>
      </div>

      {/* Driver Status Bar */}
      <div className="driver-status-bar glass-card">
        <div className="driver-profile">
          <div className="driver-avatar">
            <Shield size={20} />
          </div>
          <div className="driver-info">
            <span className="driver-name">{currentAmbulance?.driverName}</span>
            <span className="driver-vehicle">{currentAmbulance?.vehicleNumber} • {currentAmbulance?.type}</span>
          </div>
        </div>

        <div className="driver-controls">
          <select
            className="select-field"
            value={selectedDriver}
            onChange={(e) => setSelectedDriver(e.target.value)}
            style={{ width: '200px' }}
          >
            {ambulances.map((a) => (
              <option key={a.id} value={a.id}>{a.driverName} — {a.vehicleNumber}</option>
            ))}
          </select>

          <div className="status-toggle">
            <button
              className={`toggle-btn ${driverStatus === 'online' ? 'active-online' : ''}`}
              onClick={() => setDriverStatus('online')}
            >
              <Radio size={14} /> Online
            </button>
            <button
              className={`toggle-btn ${driverStatus === 'offline' ? 'active-offline' : ''}`}
              onClick={() => setDriverStatus('offline')}
            >
              <XCircle size={14} /> Offline
            </button>
          </div>
        </div>
      </div>

      <div className="driver-grid">
        {/* Vehicle Stats */}
        <div className="vehicle-stats glass-card">
          <h3><Truck size={18} /> Vehicle Status</h3>
          <div className="vehicle-stat-grid">
            <div className="v-stat">
              <Fuel size={18} />
              <div className="v-stat-info">
                <span className="v-stat-value">{currentAmbulance?.fuelLevel}%</span>
                <span className="v-stat-label">Fuel Level</span>
              </div>
              <div className="fuel-bar-lg">
                <div
                  className="fuel-fill-lg"
                  style={{
                    width: `${currentAmbulance?.fuelLevel}%`,
                    background: currentAmbulance?.fuelLevel > 50
                      ? 'var(--color-success)'
                      : currentAmbulance?.fuelLevel > 25
                      ? 'var(--color-warning)'
                      : 'var(--color-danger)',
                  }}
                />
              </div>
            </div>
            <div className="v-stat">
              <Clock size={18} />
              <div className="v-stat-info">
                <span className="v-stat-value">{currentAmbulance?.lastService}</span>
                <span className="v-stat-label">Last Service</span>
              </div>
            </div>
          </div>
          <div className="equipment-list">
            <h4>Equipment</h4>
            <div className="equipment-tags">
              {currentAmbulance?.equipment.map((eq) => (
                <span key={eq} className="equipment-tag">{eq}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Active Request */}
        {activeRequest && (
          <motion.div
            className="active-request glass-card"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring' }}
          >
            <div className="active-header">
              <AlertTriangle size={20} className="pulse-danger" />
              <h3>Active Emergency</h3>
              <span className={`badge ${activeRequest.severity === 'critical' ? 'badge-danger' : 'badge-warning'}`}>
                {activeRequest.severity}
              </span>
            </div>

            <div className="active-details">
              <div className="active-type">
                <span className="active-emoji">
                  {EMERGENCY_TYPES.find((t) => t.id === activeRequest.type)?.icon}
                </span>
                <div>
                  <span className="active-type-name">
                    {EMERGENCY_TYPES.find((t) => t.id === activeRequest.type)?.label}
                  </span>
                  <span className="active-id">{activeRequest.id}</span>
                </div>
              </div>

              <p className="active-desc">{activeRequest.description}</p>

              <div className="active-location">
                <MapPin size={16} />
                <span>{activeRequest.address || `${activeRequest.lat}, ${activeRequest.lng}`}</span>
              </div>

              {activeRequest.aiAnalysis && (
                <div className="active-ai">
                  <Zap size={14} />
                  <span>AI Score: {activeRequest.aiAnalysis.severityScore}/10 — {activeRequest.aiAnalysis.recommendedAction}</span>
                </div>
              )}

              <div className="active-actions">
                <button className="btn btn-success btn-lg" onClick={() => handleResolve(activeRequest)} style={{ flex: 1 }}>
                  <CheckCircle2 size={18} />
                  Mark as Resolved
                </button>
                <button className="btn btn-outline" style={{ flex: 0 }}>
                  <Phone size={18} />
                </button>
                <button className="btn btn-outline" style={{ flex: 0 }}>
                  <Navigation size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Pending Requests */}
        <div className="pending-requests glass-card">
          <h3><AlertTriangle size={18} /> Incoming Requests</h3>
          <div className="request-list">
            <AnimatePresence>
              {pendingRequests
                .filter((e) => e.id !== activeRequest?.id)
                .map((em) => {
                  const typeInfo = EMERGENCY_TYPES.find((t) => t.id === em.type);
                  return (
                    <motion.div
                      key={em.id}
                      className="request-card"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                    >
                      <div className="request-card-top">
                        <span className="request-emoji">{typeInfo?.icon}</span>
                        <div className="request-info">
                          <span className="request-type">{typeInfo?.label}</span>
                          <span className="request-address">{em.address || `${em.lat}, ${em.lng}`}</span>
                        </div>
                        <span className={`badge ${em.severity === 'critical' ? 'badge-danger' : 'badge-warning'}`}>
                          {em.severity}
                        </span>
                      </div>
                      <div className="request-actions">
                        <button className="btn btn-success btn-sm" onClick={() => handleAccept(em)}>
                          <CheckCircle2 size={14} /> Accept
                        </button>
                        <button className="btn btn-outline btn-sm">
                          <XCircle size={14} /> Decline
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
            </AnimatePresence>
            {pendingRequests.filter((e) => e.id !== activeRequest?.id).length === 0 && (
              <div className="empty-state">
                <Radio size={32} />
                <p>No pending requests</p>
                <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>Standing by for dispatch</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
