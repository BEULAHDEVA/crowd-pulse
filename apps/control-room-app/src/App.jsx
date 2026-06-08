import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Shield, List, Send, Truck, Hospital, Activity } from 'lucide-react';
import L from 'leaflet';

const API_BASE = "http://127.0.0.1:8000";

const emergencyIcon = L.icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/2838/2838912.png',
    iconSize: [32, 32],
});

/* ─── Header ─── */
const Header = () => (
  <div style={{
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '12px 24px', background: '#0B0B0B',
    borderBottom: '1px solid rgba(255,255,255,0.06)', zIndex: 2000,
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      <img src="/logo.png" alt="CrowdPulse" style={{ height: '30px' }} />
    </div>
    <div style={{ color: '#FF6B00', fontSize: '0.75rem', fontWeight: '700', letterSpacing: '1px' }}>CONTROL ROOM</div>
  </div>
);

function App() {
  const [emergencies, setEmergencies] = useState([]);
  const [ambulances, setAmbulances] = useState([]);
  const [chatLog, setChatLog] = useState([{ type: 'agent', message: '🟢 CrowdPulse AI Dispatcher online. Type "hi" or "assign ambulance".' }]);
  const [chatInput, setChatInput] = useState('');
  const [selectedCase, setSelectedCase] = useState(null);

  const audioRef = useRef(null);
  const countRef = useRef(0);
  const chatEndRef = useRef(null);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatLog]);

  const fetchData = async () => {
    try {
      const [emRes, ambRes] = await Promise.all([
        axios.get(`${API_BASE}/emergencies`),
        axios.get(`${API_BASE}/ambulances`),
      ]);
      setEmergencies(emRes.data);
      setAmbulances(ambRes.data);

      // Beep ONLY on new case
      if (emRes.data.length > countRef.current && countRef.current > 0) {
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current.currentTime = 0;
          audioRef.current.play().catch(() => {});
        }
      }
      countRef.current = emRes.data.length;
    } catch (err) {
      console.error("Fetch error:", err.message);
    }
  };

  const handleChat = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const msg = chatInput.trim();
    setChatInput('');
    setChatLog(prev => [...prev, { type: 'user', message: msg }]);

    try {
      const res = await axios.post(`${API_BASE}/chat`, { message: msg });
      setChatLog(prev => [...prev, { type: 'agent', message: res.data.response }]);
      fetchData(); // Refresh state after AI action
    } catch (err) {
      setChatLog(prev => [...prev, { type: 'agent', message: '❌ Connection error. Is the backend running?' }]);
    }
  };

  const manualAssign = async (caseId) => {
    try {
      const res = await axios.post(`${API_BASE}/assign`, { case_id: caseId });
      setChatLog(prev => [...prev, { type: 'agent', message: `✅ ${res.data.message}` }]);
      fetchData();
    } catch (err) {
      alert("No available ambulances or case error.");
    }
  };

  const severityColor = (s) => s === 'Critical' ? '#FF4444' : s === 'Mid' ? '#FF6B00' : '#00FF88';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: '#050505', color: 'white', fontFamily: "'Montserrat', sans-serif" }}>
      <Header />
      <audio ref={audioRef} src="/alert-beep.mp3" preload="auto" />

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr 320px', flex: 1, padding: '8px', gap: '8px', overflow: 'hidden' }}>

        {/* LEFT: AI Chat + Fleet */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', overflow: 'hidden' }}>
          <div className="glass-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: '#FF6B00', marginBottom: '10px' }}>
              <Shield size={18} /> AI COORDINATOR
            </h3>
            <div className="scrollable" style={{ flex: 1, marginBottom: '8px' }}>
              {chatLog.map((c, i) => (
                <div key={i} style={{
                  padding: '10px 12px', borderRadius: '10px', marginBottom: '8px', fontSize: '0.8rem', lineHeight: '1.4',
                  whiteSpace: 'pre-wrap', wordBreak: 'break-word',
                  background: c.type === 'user' ? 'rgba(255,107,0,0.15)' : 'rgba(255,255,255,0.04)',
                  borderLeft: c.type === 'agent' ? '3px solid #FF6B00' : '3px solid #555',
                }}>
                  {c.message}
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
            <form onSubmit={handleChat} style={{ display: 'flex', gap: '5px' }}>
              <input
                style={{ flex: 1, background: '#111', border: '1px solid #333', color: 'white', padding: '10px', borderRadius: '8px', fontSize: '0.8rem' }}
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                placeholder="'hi', 'assign', 'status'..."
              />
              <button type="submit" style={{ padding: '10px 14px', background: '#FF6B00', border: 'none', color: 'white', borderRadius: '8px', cursor: 'pointer' }}>
                <Send size={16} />
              </button>
            </form>
          </div>

          {/* Fleet Status */}
          <div className="glass-card" style={{ maxHeight: '180px' }}>
            <h4 style={{ fontSize: '0.75rem', color: '#9CA3AF', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Truck size={14} /> FLEET ({ambulances.filter(a => a.available).length}/{ambulances.length} available)
            </h4>
            <div className="scrollable" style={{ maxHeight: '120px' }}>
              {ambulances.map(a => (
                <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 8px', background: 'rgba(255,255,255,0.02)', fontSize: '0.75rem', marginBottom: '3px', borderRadius: '6px' }}>
                  <span>{a.driver} ({a.vehicle})</span>
                  <span style={{ color: a.available ? '#00FF88' : '#FF4444', fontWeight: '700' }}>{a.available ? 'IDLE' : 'BUSY'}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CENTER: Map */}
        <div className="glass-card" style={{ padding: 0, position: 'relative', overflow: 'hidden' }}>
          <MapContainer center={[12.9716, 77.5946]} zoom={13} style={{ height: '100%', width: '100%' }}>
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {emergencies.map(e => (
              <Marker key={e.id} position={[e.lat, e.lng]} icon={emergencyIcon}>
                <Popup>
                  <strong>{e.id}</strong><br />
                  {e.severity} — {e.status}<br />
                  <small>{e.message}</small>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        {/* RIGHT: Emergency Log */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', marginBottom: '10px' }}>
            <List size={18} /> EMERGENCY LOG ({emergencies.length})
          </h3>
          <div className="scrollable" style={{ flex: 1 }}>
            {emergencies.length === 0 && (
              <p style={{ textAlign: 'center', marginTop: '40px', opacity: 0.3, fontSize: '0.85rem' }}>Monitoring for SOS signals...</p>
            )}
            {emergencies.map(e => (
              <div key={e.id} onClick={() => setSelectedCase(e)}
                style={{
                  padding: '12px', borderRadius: '10px', marginBottom: '8px', cursor: 'pointer',
                  background: selectedCase?.id === e.id ? 'rgba(255,107,0,0.08)' : 'rgba(255,255,255,0.02)',
                  border: `1px solid ${selectedCase?.id === e.id ? '#FF6B00' : 'rgba(255,255,255,0.05)'}`,
                  borderLeft: `5px solid ${severityColor(e.severity)}`,
                }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', opacity: 0.5 }}>
                  <span>{e.id}</span>
                  <span>{e.timestamp}</span>
                </div>
                <p style={{ margin: '4px 0', fontSize: '0.85rem', fontWeight: '700', color: severityColor(e.severity) }}>
                  {e.severity.toUpperCase()}
                </p>
                <p style={{ fontSize: '0.75rem', opacity: 0.7, marginBottom: '6px' }}>{e.message || e.name}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.65rem', color: '#FF6B00' }}>{e.status}</span>
                  {!e.assigned_to && (
                    <button onClick={(ev) => { ev.stopPropagation(); manualAssign(e.id); }}
                      style={{ padding: '3px 10px', background: '#FF6B00', border: 'none', color: 'white', borderRadius: '5px', fontSize: '0.65rem', cursor: 'pointer', fontWeight: '700' }}>
                      ASSIGN
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

export default App;
