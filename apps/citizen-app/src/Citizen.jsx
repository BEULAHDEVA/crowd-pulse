import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = "http://127.0.0.1:8000";

const EMERGENCY_TYPES = [
  { id: 'road', name: 'Road Accident', icon: '🚗' },
  { id: 'fire', name: 'Fire Emergency', icon: '🔥' },
  { id: 'cardiac', name: 'Cardiac Emergency', icon: '❤️' },
  { id: 'building', name: 'Building Collapse', icon: '🏢' },
  { id: 'bleeding', name: 'Severe Bleeding', icon: '🩸' },
];

const SEVERITY_OPTIONS = [
  { id: 'Low', label: 'Low - Minimal assistance' },
  { id: 'Mid', label: 'Mid - Injury or urgent help' },
  { id: 'Critical', label: 'Critical - Life threatening' },
];

/* ─── Header: Logo Only ─── */
const Header = () => (
  <div style={{
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '12px 24px', background: '#0B0B0B',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
    position: 'fixed', top: 0, left: 0, right: 0, zIndex: 2000,
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      <img src="/logo.png" alt="CrowdPulse" style={{ height: '30px' }} />
    </div>
    <div style={{ color: '#FF6B00', fontSize: '0.75rem', fontWeight: '700', letterSpacing: '1px' }}>CITIZEN</div>
  </div>
);

function Citizen() {
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [severity, setSeverity] = useState('Low');
  const [selectedType, setSelectedType] = useState(null);
  const [location, setLocation] = useState({ lat: 12.90074, lng: 77.49626 });
  const [isSending, setIsSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setLocation({
          lat: pos.coords.latitude.toFixed(5),
          lng: pos.coords.longitude.toFixed(5),
        });
      });
    }
  }, []);

  const canSubmit = message.trim().length > 0 || selectedType !== null;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setIsSending(true);
    try {
      await axios.post(`${API_BASE}/emergency`, {
        name: `USER REPORT (${selectedType?.name || 'Manual'})`,
        lat: parseFloat(location.lat),
        lng: parseFloat(location.lng),
        message,
        type: selectedType?.id,
        phone,
        severity,
      });
      setSent(true);
      setTimeout(() => {
        setSent(false);
        setMessage('');
        setSelectedType(null);
        setSeverity('Low');
      }, 3000);
    } catch (err) {
      console.error(err);
      alert("Server error. Check if backend is running on port 8000.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div style={{ paddingTop: '65px' }}>
      <Header />
      <div className="citizen-container">
        {sent ? (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <div style={{ fontSize: '4rem', marginBottom: '15px' }}>✅</div>
            <h2 style={{ color: '#00FF88', marginBottom: '10px' }}>Report Sent!</h2>
            <p style={{ color: '#9CA3AF' }}>Help is being dispatched by AI. Stay safe.</p>
          </div>
        ) : (
          <>
            <div className="top-header">
              <span className="siren-icon">🚨</span>
              <h1>Report Emergency</h1>
              <p className="subtitle">Your report reaches responders instantly via AI</p>
            </div>
            <div className="input-section">
              <label className="label">YOUR PHONE (OPTIONAL)</label>
              <input className="input-field" placeholder="+91-XXXXX-XXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} />

              <label className="label">SELECT SEVERITY</label>
              <select
                className="input-field"
                style={{ backgroundColor: '#0B0B0B', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer' }}
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
              >
                {SEVERITY_OPTIONS.map(opt => <option key={opt.id} value={opt.id}>{opt.label}</option>)}
              </select>

              <label className="label">DESCRIBE THE EMERGENCY *</label>
              <textarea
                className="input-field"
                placeholder="e.g. '5 injured, 2 unconscious near Gateway of India. Car accident.'"
                value={message}
                onChange={(e) => setMessage(e.target.value.slice(0, 300))}
              />
              <span className="char-counter">{message.length}/300</span>

              <label className="label">QUICK REPORT</label>
              <div className="quick-report-grid">
                {EMERGENCY_TYPES.map(opt => (
                  <button key={opt.id}
                    className={`quick-btn ${selectedType?.id === opt.id ? 'active' : ''}`}
                    onClick={() => setSelectedType(selectedType?.id === opt.id ? null : opt)}>
                    {opt.icon} {opt.name}
                  </button>
                ))}
              </div>

              <div className="location-card">
                <div className="location-left">
                  <span className="pin-icon">📍</span>
                  <div className="location-text">
                    <h4>Live GPS Location Active</h4>
                    <p>{location.lat}, {location.lng}</p>
                  </div>
                </div>
                <div className="blue-dot"></div>
              </div>

              <button className={`submit-btn ${canSubmit ? 'enabled' : ''}`} disabled={!canSubmit || isSending} onClick={handleSubmit}>
                {isSending ? "SENDING..." : "🚨 SEND EMERGENCY REPORT"}
              </button>
            </div>
            <p className="footer-text">Processed by AI · Dispatched to nearest responder instantly</p>
          </>
        )}
      </div>
    </div>
  );
}

export default Citizen;
