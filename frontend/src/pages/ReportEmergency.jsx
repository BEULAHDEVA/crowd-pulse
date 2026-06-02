// =============================================================
// Emergency Report Page
// User-facing emergency submission form
// =============================================================

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  MapPin,
  Phone,
  User,
  FileText,
  Send,
  Zap,
  CheckCircle2,
  Loader2,
  Navigation,
  Brain,
  Truck,
  Building2,
  Bell,
} from 'lucide-react';
import { useEmergency } from '../data/emergencyStore';
import { EMERGENCY_TYPES } from '../data/mockData';
import { PriorityAgent, DispatchAgent, HospitalAgent } from '../data/aiAgents';
import './ReportEmergency.css';

export default function ReportEmergency() {
  const { submitEmergency, state } = useEmergency();
  const [form, setForm] = useState({
    type: '',
    reporterName: '',
    reporterPhone: '',
    description: '',
    lat: 28.6139,
    lng: 77.2090,
    address: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [locating, setLocating] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [step, setStep] = useState(1); // Multi-step form
  const [aiSteps, setAiSteps] = useState([]);

  // Simulate GPS capture
  function captureLocation() {
    setLocating(true);
    setTimeout(() => {
      const lat = 28.6139 + (Math.random() - 0.5) * 0.04;
      const lng = 77.2090 + (Math.random() - 0.5) * 0.04;
      setForm((prev) => ({
        ...prev,
        lat: Math.round(lat * 10000) / 10000,
        lng: Math.round(lng * 10000) / 10000,
        address: `${Math.floor(Math.random() * 200)}, Sector ${Math.floor(Math.random() * 50)}, New Delhi`,
      }));
      setLocating(false);
    }, 1500);
  }

  useEffect(() => {
    captureLocation();
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.type || !form.reporterName || !form.reporterPhone) return;

    setSubmitted(true);

    // Show AI processing steps with delays
    const steps = [
      { id: 1, agent: 'Priority Agent', icon: '🧠', status: 'processing', detail: 'Analyzing severity...' },
      { id: 2, agent: 'Dispatch Agent', icon: '🚑', status: 'waiting', detail: 'Finding best ambulance...' },
      { id: 3, agent: 'Hospital Agent', icon: '🏥', status: 'waiting', detail: 'Checking availability...' },
      { id: 4, agent: 'Alert Agent', icon: '📡', status: 'waiting', detail: 'Sending notifications...' },
    ];

    setAiSteps(steps);

    // Priority Agent
    setTimeout(() => {
      const analysis = PriorityAgent.analyze(form);
      setAiSteps((prev) =>
        prev.map((s) =>
          s.id === 1
            ? { ...s, status: 'complete', detail: `Severity: ${analysis.severityScore}/10 — ${analysis.priorityLevel}` }
            : s.id === 2
            ? { ...s, status: 'processing' }
            : s
        )
      );
    }, 1200);

    // Dispatch Agent
    setTimeout(() => {
      const dispatch = DispatchAgent.findBestAmbulance(form);
      setAiSteps((prev) =>
        prev.map((s) =>
          s.id === 2
            ? { ...s, status: 'complete', detail: dispatch.success ? `${dispatch.ambulance.vehicleNumber} — ETA ${dispatch.eta}` : 'Escalating...' }
            : s.id === 3
            ? { ...s, status: 'processing' }
            : s
        )
      );
    }, 2400);

    // Hospital Agent
    setTimeout(() => {
      const hospital = HospitalAgent.findBestHospital(form);
      setAiSteps((prev) =>
        prev.map((s) =>
          s.id === 3
            ? { ...s, status: 'complete', detail: hospital.success ? `${hospital.hospital.name} — ${hospital.distance}` : 'Searching...' }
            : s.id === 4
            ? { ...s, status: 'processing' }
            : s
        )
      );
    }, 3600);

    // Alert Agent + Submit
    setTimeout(() => {
      setAiSteps((prev) =>
        prev.map((s) =>
          s.id === 4
            ? { ...s, status: 'complete', detail: 'All parties notified' }
            : s
        )
      );
      submitEmergency(form);
    }, 4500);
  }

  if (submitted) {
    return (
      <motion.div
        className="report-page"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="report-submitted">
          <motion.div
            className="submitted-content glass-card"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          >
            <div className="ai-processing-header">
              <Zap size={28} className="ai-icon-pulse" />
              <h2>AI Agents Processing</h2>
              <p>Multi-agent system coordinating your emergency response</p>
            </div>

            <div className="ai-steps">
              {aiSteps.map((s, i) => (
                <motion.div
                  key={s.id}
                  className={`ai-step ai-step-${s.status}`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.15 }}
                >
                  <div className="ai-step-icon">{s.icon}</div>
                  <div className="ai-step-info">
                    <span className="ai-step-name">{s.agent}</span>
                    <span className="ai-step-detail">{s.detail}</span>
                  </div>
                  <div className="ai-step-status">
                    {s.status === 'processing' && <Loader2 size={18} className="spin-icon" />}
                    {s.status === 'complete' && <CheckCircle2 size={18} />}
                    {s.status === 'waiting' && <div className="step-dot" />}
                  </div>
                </motion.div>
              ))}
            </div>

            {aiSteps.every((s) => s.status === 'complete') && (
              <motion.div
                className="submission-success"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <CheckCircle2 size={48} className="success-icon" />
                <h3>Emergency Response Initiated!</h3>
                <p>All agents have completed processing. Help is on the way.</p>
                <button className="btn btn-primary btn-lg" onClick={() => { setSubmitted(false); setForm({ type: '', reporterName: '', reporterPhone: '', description: '', lat: 28.6139, lng: 77.2090, address: '' }); setStep(1); captureLocation(); }}>
                  Report Another Emergency
                </button>
              </motion.div>
            )}
          </motion.div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="report-page"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="report-header">
        <h1>
          <AlertTriangle size={28} className="header-icon-danger" />
          Report Emergency
        </h1>
        <p>Your location is automatically captured. Fill in the details below for immediate AI-powered response.</p>
      </div>

      <div className="report-layout">
        {/* Form */}
        <div className="report-form-section glass-card">
          {/* Step indicator */}
          <div className="step-indicators">
            {[1, 2, 3].map((s) => (
              <div key={s} className={`step-dot-indicator ${step >= s ? 'active' : ''}`}>
                <div className="step-num">{s}</div>
                <span>{s === 1 ? 'Type' : s === 2 ? 'Details' : 'Confirm'}</span>
              </div>
            ))}
            <div className="step-line" />
          </div>

          <form onSubmit={handleSubmit}>
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  className="form-step"
                >
                  <h3>Select Emergency Type</h3>
                  <div className="emergency-type-grid">
                    {EMERGENCY_TYPES.map((t) => (
                      <motion.button
                        key={t.id}
                        type="button"
                        className={`type-card ${form.type === t.id ? 'selected' : ''}`}
                        onClick={() => setForm((prev) => ({ ...prev, type: t.id }))}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                      >
                        <span className="type-emoji">{t.icon}</span>
                        <span className="type-label">{t.label}</span>
                        <span className={`type-severity ${t.severity}`}>{t.severity}</span>
                      </motion.button>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-lg"
                    disabled={!form.type}
                    onClick={() => setStep(2)}
                    style={{ width: '100%', marginTop: '20px' }}
                  >
                    Continue
                  </button>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  className="form-step"
                >
                  <h3>Your Information</h3>
                  <div className="form-group">
                    <label className="form-label"><User size={14} /> Full Name</label>
                    <input
                      className="input-field"
                      type="text"
                      placeholder="Enter your name"
                      value={form.reporterName}
                      onChange={(e) => setForm((prev) => ({ ...prev, reporterName: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label"><Phone size={14} /> Phone Number</label>
                    <input
                      className="input-field"
                      type="tel"
                      placeholder="+91-XXXXXXXXXX"
                      value={form.reporterPhone}
                      onChange={(e) => setForm((prev) => ({ ...prev, reporterPhone: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label"><FileText size={14} /> Describe the Emergency</label>
                    <textarea
                      className="input-field"
                      placeholder="Describe what happened, number of people involved, any medical conditions..."
                      value={form.description}
                      onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                      rows={4}
                    />
                  </div>
                  <div className="form-buttons">
                    <button type="button" className="btn btn-outline" onClick={() => setStep(1)}>Back</button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={!form.reporterName || !form.reporterPhone}
                      onClick={() => setStep(3)}
                    >
                      Continue
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  className="form-step"
                >
                  <h3>Confirm & Send</h3>
                  <div className="confirm-summary">
                    <div className="confirm-item">
                      <span className="confirm-label">Type</span>
                      <span className="confirm-value">
                        {EMERGENCY_TYPES.find((t) => t.id === form.type)?.icon}{' '}
                        {EMERGENCY_TYPES.find((t) => t.id === form.type)?.label}
                      </span>
                    </div>
                    <div className="confirm-item">
                      <span className="confirm-label">Name</span>
                      <span className="confirm-value">{form.reporterName}</span>
                    </div>
                    <div className="confirm-item">
                      <span className="confirm-label">Phone</span>
                      <span className="confirm-value">{form.reporterPhone}</span>
                    </div>
                    <div className="confirm-item">
                      <span className="confirm-label">Location</span>
                      <span className="confirm-value">
                        <MapPin size={14} /> {form.address || `${form.lat}, ${form.lng}`}
                      </span>
                    </div>
                    {form.description && (
                      <div className="confirm-item">
                        <span className="confirm-label">Description</span>
                        <span className="confirm-value">{form.description}</span>
                      </div>
                    )}
                  </div>
                  <div className="form-buttons">
                    <button type="button" className="btn btn-outline" onClick={() => setStep(2)}>Back</button>
                    <button type="submit" className="btn btn-danger btn-lg">
                      <Send size={18} />
                      Send Emergency Alert
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </div>

        {/* Location Preview */}
        <div className="report-sidebar">
          <div className="location-card glass-card">
            <div className="location-header">
              <Navigation size={18} />
              <h4>Your Location</h4>
              {locating && <Loader2 size={16} className="spin-icon" />}
            </div>
            <div className="location-coords">
              <span>Lat: {form.lat}</span>
              <span>Lng: {form.lng}</span>
            </div>
            {form.address && (
              <p className="location-address">
                <MapPin size={14} /> {form.address}
              </p>
            )}
            <button
              className="btn btn-outline btn-sm"
              onClick={captureLocation}
              disabled={locating}
              style={{ width: '100%', marginTop: '12px' }}
            >
              {locating ? 'Locating...' : 'Refresh Location'}
            </button>
          </div>

          <div className="ai-info-card glass-card">
            <h4><Zap size={16} /> AI Response Pipeline</h4>
            <div className="pipeline-steps">
              <div className="pipeline-step">
                <Brain size={16} />
                <span>Priority Analysis</span>
              </div>
              <div className="pipeline-arrow">→</div>
              <div className="pipeline-step">
                <Truck size={16} />
                <span>Ambulance Dispatch</span>
              </div>
              <div className="pipeline-arrow">→</div>
              <div className="pipeline-step">
                <Building2 size={16} />
                <span>Hospital Match</span>
              </div>
              <div className="pipeline-arrow">→</div>
              <div className="pipeline-step">
                <Bell size={16} />
                <span>Alert All Parties</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
