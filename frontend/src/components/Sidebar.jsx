// =============================================================
// Navigation Sidebar Component
// =============================================================

import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  AlertTriangle,
  Truck,
  Building2,
  Activity,
  Bell,
  Settings,
  Zap,
  Menu,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { useEmergency } from '../data/emergencyStore';
import './Sidebar.css';

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Control Room' },
  { path: '/report', icon: AlertTriangle, label: 'Report Emergency' },
  { path: '/driver', icon: Truck, label: 'Driver Panel' },
  { path: '/hospitals', icon: Building2, label: 'Hospitals' },
  { path: '/tracking', icon: Activity, label: 'Live Tracking' },
  { path: '/alerts', icon: Bell, label: 'Alerts' },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { state } = useEmergency();
  const location = useLocation();

  const activeEmergencies = state.emergencies.filter(
    (e) => e.status !== 'resolved'
  ).length;

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="sidebar-mobile-toggle"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle navigation"
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Overlay */}
      {mobileOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <motion.aside
        className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}
        initial={false}
        animate={{ width: collapsed ? 72 : 260 }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      >
        {/* Logo */}
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="logo-icon">
              <Zap size={20} />
            </div>
            {!collapsed && (
              <motion.div
                className="logo-text"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                <span className="logo-title">CrowdPulse</span>
                <span className="logo-subtitle">Emergency AI</span>
              </motion.div>
            )}
          </div>
          <button
            className="sidebar-collapse-btn"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <Menu size={16} />
          </button>
        </div>

        {/* Live indicator */}
        {!collapsed && (
          <div className="sidebar-live-status">
            <div className="live-dot" />
            <span>SYSTEM LIVE</span>
            <span className="live-count">{activeEmergencies} active</span>
          </div>
        )}

        {/* Navigation */}
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
              onClick={() => setMobileOpen(false)}
              title={collapsed ? item.label : undefined}
            >
              <div className="sidebar-link-icon">
                <item.icon size={20} />
              </div>
              {!collapsed && (
                <span className="sidebar-link-label">{item.label}</span>
              )}
              {!collapsed && item.path === '/alerts' && state.notifications.length > 0 && (
                <span className="sidebar-badge">{state.notifications.length}</span>
              )}
              {!collapsed && item.path === '/' && activeEmergencies > 0 && (
                <span className="sidebar-badge danger">{activeEmergencies}</span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom */}
        {!collapsed && (
          <div className="sidebar-footer">
            <div className="sidebar-version">
              <Settings size={14} />
              <span>v2.0 • AI Engine Active</span>
            </div>
          </div>
        )}
      </motion.aside>
    </>
  );
}
