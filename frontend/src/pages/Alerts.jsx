// =============================================================
// Alerts Page
// =============================================================

import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  AlertTriangle,
  CheckCircle2,
  X,
  Filter,
  Clock,
  Zap,
  Truck,
  Building2,
  Radio,
  Shield,
} from 'lucide-react';
import { useEmergency } from '../data/emergencyStore';
import { useState } from 'react';
import './Alerts.css';

export default function Alerts() {
  const { state, dispatch } = useEmergency();
  const { notifications, activityLog } = state;
  const [filter, setFilter] = useState('all');

  const filteredNotifications = filter === 'all'
    ? notifications
    : notifications.filter((n) => n.type === filter);

  function dismissNotification(id) {
    dispatch({ type: 'DISMISS_NOTIFICATION', payload: id });
  }

  function getAlertIcon(type) {
    switch (type) {
      case 'danger': return <AlertTriangle size={18} />;
      case 'success': return <CheckCircle2 size={18} />;
      default: return <Bell size={18} />;
    }
  }

  return (
    <motion.div
      className="alerts-page"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="alerts-header">
        <h1>
          <Bell size={28} style={{ color: 'var(--color-warning)' }} />
          Notifications & Alerts
        </h1>
        <p>System notifications, AI agent alerts, and escalation triggers</p>
      </div>

      {/* Filter Bar */}
      <div className="alerts-filter-bar glass-card">
        <div className="filter-buttons">
          {['all', 'danger', 'info'].map((f) => (
            <button
              key={f}
              className={`filter-btn ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f === 'all' && <Bell size={14} />}
              {f === 'danger' && <AlertTriangle size={14} />}
              {f === 'info' && <Zap size={14} />}
              {f.charAt(0).toUpperCase() + f.slice(1)}
              {f === 'all' && <span className="filter-count">{notifications.length}</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="alerts-layout">
        {/* Notifications */}
        <div className="notifications-section">
          <h3><Bell size={18} /> Recent Notifications</h3>
          <div className="notification-list">
            <AnimatePresence>
              {filteredNotifications.length > 0 ? (
                filteredNotifications.map((notif, i) => (
                  <motion.div
                    key={notif.id}
                    className={`notification-card notification-${notif.type}`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20, height: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <div className={`notification-icon-wrapper icon-${notif.type}`}>
                      {getAlertIcon(notif.type)}
                    </div>
                    <div className="notification-content">
                      <span className="notification-title">{notif.title}</span>
                      <p className="notification-message">{notif.message}</p>
                      <span className="notification-time">
                        <Clock size={12} /> {notif.timestamp ? new Date(notif.timestamp).toLocaleTimeString() : 'Just now'}
                      </span>
                    </div>
                    <button
                      className="notification-dismiss"
                      onClick={() => dismissNotification(notif.id)}
                    >
                      <X size={16} />
                    </button>
                  </motion.div>
                ))
              ) : (
                <div className="empty-state">
                  <Bell size={40} />
                  <p>No notifications</p>
                  <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                    Report an emergency to see AI agent notifications here
                  </span>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Activity Log */}
        <div className="activity-log-section glass-card">
          <h3><Radio size={18} /> System Activity Log</h3>
          <div className="system-log">
            {activityLog.slice(0, 15).map((log, i) => (
              <motion.div
                key={log.id}
                className="log-entry"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.04 }}
              >
                <span className="log-icon">{log.icon}</span>
                <div className="log-info">
                  <span className="log-event">{log.event}</span>
                  <span className={`log-severity log-${log.severity}`}>{log.severity}</span>
                </div>
                <span className="log-time">{log.time}</span>
              </motion.div>
            ))}
          </div>

          {/* Quick Stats */}
          <div className="alert-stats">
            <div className="alert-stat">
              <Shield size={16} />
              <div>
                <span className="alert-stat-value">{state.stats.totalEmergencies}</span>
                <span className="alert-stat-label">Total Events</span>
              </div>
            </div>
            <div className="alert-stat">
              <Truck size={16} />
              <div>
                <span className="alert-stat-value">{state.ambulances.filter(a => a.status === 'en-route').length}</span>
                <span className="alert-stat-label">Units Active</span>
              </div>
            </div>
            <div className="alert-stat">
              <Building2 size={16} />
              <div>
                <span className="alert-stat-value">{state.hospitals.filter(h => h.status === 'operational').length}</span>
                <span className="alert-stat-label">Hospitals Online</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
