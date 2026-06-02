// =============================================================
// Hospital Dashboard Page
// =============================================================

import { motion } from 'framer-motion';
import {
  Building2,
  Bed,
  Heart,
  Activity,
  Stethoscope,
  Star,
  Clock,
  AlertCircle,
  Wind,
} from 'lucide-react';
import { useEmergency } from '../data/emergencyStore';
import './HospitalDashboard.css';

export default function HospitalDashboard() {
  const { state } = useEmergency();
  const { hospitals } = state;

  const totalBeds = hospitals.reduce((s, h) => s + h.totalBeds, 0);
  const availableBeds = hospitals.reduce((s, h) => s + h.availableBeds, 0);
  const totalICU = hospitals.reduce((s, h) => s + h.icuBeds, 0);
  const availableICU = hospitals.reduce((s, h) => s + h.icuAvailable, 0);
  const totalVent = hospitals.reduce((s, h) => s + h.ventilators, 0);
  const availableVent = hospitals.reduce((s, h) => s + h.ventilatorsAvailable, 0);

  const summaryCards = [
    { label: 'Total Beds', value: `${availableBeds}/${totalBeds}`, icon: Bed, color: 'accent', pct: Math.round((availableBeds / totalBeds) * 100) },
    { label: 'ICU Available', value: `${availableICU}/${totalICU}`, icon: Heart, color: 'danger', pct: Math.round((availableICU / totalICU) * 100) },
    { label: 'Ventilators', value: `${availableVent}/${totalVent}`, icon: Wind, color: 'info', pct: Math.round((availableVent / totalVent) * 100) },
    { label: 'Hospitals Online', value: `${hospitals.filter((h) => h.status === 'operational').length}/${hospitals.length}`, icon: Building2, color: 'success', pct: Math.round((hospitals.filter((h) => h.status === 'operational').length / hospitals.length) * 100) },
  ];

  return (
    <motion.div
      className="hospital-page"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="hospital-header">
        <h1>
          <Building2 size={28} style={{ color: 'var(--color-success)' }} />
          Hospital Network
        </h1>
        <p>Real-time bed/ICU availability across all connected hospitals</p>
      </div>

      {/* Summary Cards */}
      <div className="hospital-summary-grid">
        {summaryCards.map((card) => (
          <motion.div
            key={card.label}
            className="hospital-summary-card glass-card"
            whileHover={{ y: -4 }}
          >
            <div className={`hospital-summary-icon icon-${card.color}`}>
              <card.icon size={20} />
            </div>
            <div className="hospital-summary-value">{card.value}</div>
            <div className="hospital-summary-label">{card.label}</div>
            <div className="hospital-summary-bar">
              <div
                className={`hospital-summary-fill fill-${card.color}`}
                style={{ width: `${card.pct}%` }}
              />
            </div>
            <span className="hospital-summary-pct">{card.pct}% available</span>
          </motion.div>
        ))}
      </div>

      {/* Hospital Cards */}
      <div className="hospitals-grid">
        {hospitals.map((hosp, i) => (
          <motion.div
            key={hosp.id}
            className={`hospital-card glass-card ${hosp.status === 'critical' ? 'hospital-critical' : ''}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ y: -4 }}
          >
            <div className="hospital-card-header">
              <div className="hospital-name-group">
                <h3>{hosp.name}</h3>
                <div className="hospital-rating">
                  <Star size={14} fill="var(--color-warning)" color="var(--color-warning)" />
                  <span>{hosp.rating}</span>
                </div>
              </div>
              <span className={`badge ${hosp.status === 'operational' ? 'badge-success' : 'badge-danger'}`}>
                {hosp.status}
              </span>
            </div>

            {hosp.status === 'critical' && (
              <div className="hospital-alert">
                <AlertCircle size={14} />
                <span>Low capacity — Bed availability critical</span>
              </div>
            )}

            <div className="hospital-stats-grid">
              <div className="hospital-stat">
                <Bed size={16} />
                <div>
                  <span className="h-stat-value">{hosp.availableBeds}</span>
                  <span className="h-stat-total">/{hosp.totalBeds}</span>
                </div>
                <span className="h-stat-label">Beds</span>
              </div>
              <div className="hospital-stat">
                <Heart size={16} />
                <div>
                  <span className="h-stat-value" style={{ color: hosp.icuAvailable === 0 ? 'var(--color-danger)' : 'inherit' }}>
                    {hosp.icuAvailable}
                  </span>
                  <span className="h-stat-total">/{hosp.icuBeds}</span>
                </div>
                <span className="h-stat-label">ICU</span>
              </div>
              <div className="hospital-stat">
                <Wind size={16} />
                <div>
                  <span className="h-stat-value">{hosp.ventilatorsAvailable}</span>
                  <span className="h-stat-total">/{hosp.ventilators}</span>
                </div>
                <span className="h-stat-label">Vents</span>
              </div>
              <div className="hospital-stat">
                <Clock size={16} />
                <div>
                  <span className="h-stat-value">{hosp.responseTime}</span>
                </div>
                <span className="h-stat-label">Avg ETA</span>
              </div>
            </div>

            <div className="hospital-specialties">
              {hosp.specialties.map((s) => (
                <span key={s} className="specialty-tag">{s}</span>
              ))}
            </div>

            {/* Bed utilization bar */}
            <div className="bed-utilization">
              <div className="bed-bar-header">
                <span>Bed Utilization</span>
                <span>{Math.round(((hosp.totalBeds - hosp.availableBeds) / hosp.totalBeds) * 100)}%</span>
              </div>
              <div className="bed-bar">
                <div
                  className="bed-fill"
                  style={{
                    width: `${((hosp.totalBeds - hosp.availableBeds) / hosp.totalBeds) * 100}%`,
                    background:
                      hosp.availableBeds / hosp.totalBeds > 0.3
                        ? 'var(--color-success)'
                        : hosp.availableBeds / hosp.totalBeds > 0.1
                        ? 'var(--color-warning)'
                        : 'var(--color-danger)',
                  }}
                />
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
