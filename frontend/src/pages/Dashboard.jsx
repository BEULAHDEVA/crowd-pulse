// =============================================================
// Control Room Dashboard - Main Page
// =============================================================

import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  Clock,
  Heart,
  Truck,
  Building2,
  TrendingUp,
  Zap,
  MapPin,
  ChevronRight,
  Eye,
} from 'lucide-react';
import { useEmergency } from '../data/emergencyStore';
import { EMERGENCY_TYPES } from '../data/mockData';
import LiveMap from '../components/LiveMap';
import './Dashboard.css';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.4, 0, 0.2, 1] } },
};

export default function Dashboard() {
  const { state, dispatch } = useEmergency();
  const { emergencies, stats, activityLog, ambulances, hospitals } = state;

  const activeEmergencies = emergencies.filter((e) => e.status !== 'resolved');

  const statCards = [
    {
      label: 'Active Emergencies',
      value: activeEmergencies.length,
      icon: AlertTriangle,
      color: 'danger',
      glow: 'var(--shadow-glow-danger)',
      change: '+2 today',
    },
    {
      label: 'Avg Response Time',
      value: stats.avgResponseTime,
      icon: Clock,
      color: 'accent',
      glow: 'var(--shadow-glow-accent)',
      change: '-1.2 min',
    },
    {
      label: 'Ambulances Active',
      value: `${ambulances.filter((a) => a.status !== 'maintenance').length}/${ambulances.length}`,
      icon: Truck,
      color: 'info',
      glow: 'var(--color-info-glow)',
      change: '1 in maintenance',
    },
    {
      label: 'Lives Saved',
      value: stats.livesaved.toLocaleString(),
      icon: Heart,
      color: 'success',
      glow: 'var(--shadow-glow-success)',
      change: '+23 this week',
    },
    {
      label: 'Hospitals Online',
      value: `${hospitals.filter((h) => h.status === 'operational').length}/${hospitals.length}`,
      icon: Building2,
      color: 'cyan',
      glow: 'var(--color-cyan-glow)',
      change: 'All systems go',
    },
    {
      label: 'Resolved Today',
      value: stats.resolvedToday,
      icon: TrendingUp,
      color: 'success',
      glow: 'var(--shadow-glow-success)',
      change: '96% success rate',
    },
  ];

  function getSeverityClass(severity) {
    if (severity === 'critical') return 'badge-danger';
    if (severity === 'high') return 'badge-warning';
    return 'badge-success';
  }

  function getStatusClass(status) {
    switch (status) {
      case 'pending': return 'status-pending';
      case 'dispatched': return 'status-active';
      case 'en-route': return 'status-active';
      case 'resolved': return 'status-active';
      default: return 'status-pending';
    }
  }

  function timeSince(dateStr) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    return `${Math.floor(mins / 60)}h ago`;
  }

  return (
    <motion.div
      className="dashboard"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div className="dashboard-header" variants={itemVariants}>
        <div className="dashboard-header-left">
          <h1>
            <Zap size={28} className="header-icon" />
            Control Room
          </h1>
          <p className="dashboard-subtitle">
            Real-time emergency monitoring & AI-powered coordination
          </p>
        </div>
        <div className="dashboard-header-right">
          <div className="live-indicator">
            <div className="live-dot-lg" />
            <span>LIVE</span>
          </div>
          <span className="header-time">
            {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div className="stats-grid" variants={itemVariants}>
        {statCards.map((card) => (
          <motion.div
            key={card.label}
            className={`stat-card stat-${card.color}`}
            whileHover={{ scale: 1.02, y: -4 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          >
            <div className="stat-card-header">
              <div className={`stat-icon stat-icon-${card.color}`}>
                <card.icon size={20} />
              </div>
              <span className="stat-change">{card.change}</span>
            </div>
            <div className="stat-value">{card.value}</div>
            <div className="stat-label">{card.label}</div>
          </motion.div>
        ))}
      </motion.div>

      {/* Main Content Grid */}
      <div className="dashboard-grid">
        {/* Map Section */}
        <motion.div className="dashboard-map-section glass-card" variants={itemVariants}>
          <div className="section-header">
            <h3><MapPin size={18} /> Live Emergency Map</h3>
            <span className="section-count">{activeEmergencies.length} incidents</span>
          </div>
          <div className="map-container">
            <LiveMap
              emergencies={activeEmergencies}
              ambulances={ambulances}
              hospitals={hospitals}
            />
          </div>
        </motion.div>

        {/* Active Emergencies */}
        <motion.div className="dashboard-emergencies glass-card" variants={itemVariants}>
          <div className="section-header">
            <h3><AlertTriangle size={18} /> Active Emergencies</h3>
            <span className="section-count">{activeEmergencies.length}</span>
          </div>
          <div className="emergency-list">
            <AnimatePresence>
              {activeEmergencies.map((em) => {
                const typeInfo = EMERGENCY_TYPES.find((t) => t.id === em.type);
                return (
                  <motion.div
                    key={em.id}
                    className={`emergency-card ${em.severity === 'critical' ? 'critical-pulse' : ''}`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    layout
                    onClick={() => dispatch({ type: 'SELECT_EMERGENCY', payload: em })}
                  >
                    <div className="emergency-card-top">
                      <span className="emergency-type-icon">{typeInfo?.icon}</span>
                      <div className="emergency-card-info">
                        <span className="emergency-card-id">{em.id}</span>
                        <span className="emergency-card-type">{typeInfo?.label}</span>
                      </div>
                      <span className={`badge ${getSeverityClass(em.severity)}`}>
                        {em.severity}
                      </span>
                    </div>
                    <p className="emergency-card-desc">{em.description?.slice(0, 80)}...</p>
                    <div className="emergency-card-bottom">
                      <span className={`status-indicator ${getStatusClass(em.status)}`}>
                        {em.status}
                      </span>
                      {em.eta && <span className="emergency-eta">ETA: {em.eta}</span>}
                      <span className="emergency-time">{timeSince(em.reportedAt)}</span>
                    </div>
                    {em.aiAnalysis && (
                      <div className="emergency-ai-bar">
                        <Zap size={12} />
                        <span>AI Score: {em.aiAnalysis.severityScore}/10</span>
                        <span className="ai-priority">{em.aiAnalysis.priorityLevel}</span>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
            {activeEmergencies.length === 0 && (
              <div className="empty-state">
                <Activity size={40} />
                <p>No active emergencies</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Activity Feed */}
        <motion.div className="dashboard-activity glass-card" variants={itemVariants}>
          <div className="section-header">
            <h3><Activity size={18} /> Activity Feed</h3>
          </div>
          <div className="activity-feed">
            {activityLog.slice(0, 10).map((log, i) => (
              <motion.div
                key={log.id}
                className="activity-item"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <span className="activity-icon">{log.icon}</span>
                <div className="activity-info">
                  <span className="activity-event">{log.event}</span>
                  <span className="activity-time">{log.time}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Ambulance Fleet Status */}
        <motion.div className="dashboard-fleet glass-card" variants={itemVariants}>
          <div className="section-header">
            <h3><Truck size={18} /> Fleet Status</h3>
          </div>
          <div className="fleet-grid">
            {ambulances.map((amb) => (
              <div key={amb.id} className={`fleet-card fleet-${amb.status}`}>
                <div className="fleet-card-top">
                  <span className="fleet-vehicle">{amb.vehicleNumber}</span>
                  <span className={`badge ${amb.status === 'available' ? 'badge-success' : amb.status === 'en-route' ? 'badge-warning' : 'badge-danger'}`}>
                    {amb.status}
                  </span>
                </div>
                <div className="fleet-card-info">
                  <span>{amb.driverName}</span>
                  <span className="fleet-type">{amb.type}</span>
                </div>
                <div className="fleet-fuel">
                  <div className="fuel-bar">
                    <div
                      className="fuel-fill"
                      style={{
                        width: `${amb.fuelLevel}%`,
                        background: amb.fuelLevel > 50 ? 'var(--color-success)' : amb.fuelLevel > 25 ? 'var(--color-warning)' : 'var(--color-danger)',
                      }}
                    />
                  </div>
                  <span className="fuel-text">{amb.fuelLevel}%</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
