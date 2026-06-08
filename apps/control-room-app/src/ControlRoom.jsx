import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Shield, MessageSquare, List, MapPin, Send, Truck, Hospital, Activity } from 'lucide-react';
import L from 'leaflet';

const API_BASE = "http://127.0.0.1:8000";

// Custom icons
const citizenIcon = L.icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/2838/2838912.png',
    iconSize: [30, 30],
});

const hospitalIcon = L.icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/4320/4320337.png',
    iconSize: [35, 35],
});

function App() {
  const [emergencies, setEmergencies] = useState([]);
  const [ambulances, setAmbulances] = useState([]);
  const [nearbyHospitals, setNearbyHospitals] = useState([]);
  const [selectedCase, setSelectedCase] = useState(null);
  const [chatLog, setChatLog] = useState([{ type: 'agent', message: 'Ready to coordinate. Waiting for reports.' }]);
  const [chatInput, setChatInput] = useState('');
  const prevCount = useRef(0);
  const audioRef = useRef(null);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const emRes = await axios.get(`${API_BASE}/emergencies`);
      const ambRes = await axios.get(`${API_BASE}/ambulances`);
      
      const newEmergencies = emRes.data;
      setEmergencies(newEmergencies);
      setAmbulances(ambRes.data);

      // Play alert ONLY if count increased
      if (newEmergencies.length > prevCount.current) {
        if (audioRef.current) {
          audioRef.current.currentTime = 0;
          audioRef.current.play().catch(e => console.log("Audio play blocked", e));
        }
      }
      prevCount.current = newEmergencies.length;
    } catch (err) {
      console.error("Fetch Data Error", err);
    }
  };

  const handleCaseSelect = async (e) => {
    setSelectedCase(e);
    try {
      const res = await axios.post(`${API_BASE}/nearby-hospitals`, {
        lat: e.lat,
        lng: e.lng
      });
      setNearbyHospitals(res.data);
    } catch (err) {
      console.error("Nearby Hospitals Error", err);
    }
  };

  const handleChat = async (e) => {
    e.preventDefault();
    if (!chatInput) return;
    
    const userMsg = chatInput;
    setChatInput('');
    setChatLog(prev => [...prev, { type: 'user', message: userMsg }]);
    
    try {
      const res = await axios.post(`${API_BASE}/chat`, { message: userMsg });
      setChatLog(prev => [...prev, { type: 'agent', message: res.data.response }]);
    } catch (err) {
      setChatLog(prev => [...prev, { type: 'agent', message: 'Error connecting to AI Agent.' }]);
    }
  };

  const manualAssign = async (cid, rid) => {
    try {
      await axios.post(`${API_BASE}/assign`, {
        case_id: cid,
        responder_id: rid
      });
      fetchData();
    } catch (err) {
      alert("Assignment failed!");
    }
  };

  return (
    <div className="dashboard-container">
      <audio ref={audioRef} src="https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3" preload="auto" />
      
      {/* LEFT PANEL: AI & AMBULANCES */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', height: '100vh', padding: '10px' }}>
        <div className="glass-card" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Shield color="var(--accent-orange)" /> AI COORDINATOR
          </h3>
          <div className="scrollable" style={{ flex: 1, marginBottom: '1rem' }}>
            {chatLog.map((chat, idx) => (
              <div key={idx} className={`chat-bubble ${chat.type}`}>
                {chat.message}
              </div>
            ))}
          </div>
          <form onSubmit={handleChat} style={{ display: 'flex', gap: '5px' }}>
            <input 
              type="text" 
              placeholder="Talk to Dispatcher..." 
              className="glass-card"
              style={{ flex: 1, padding: '10px', fontSize: '0.8rem', color: 'white' }}
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
            />
            <button className="btn-primary" type="submit"><Send size={16}/></button>
          </form>
        </div>

        <div className="glass-card" style={{ flex: 1 }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Truck color="var(--accent-orange)" /> AMBULANCE FLEET
          </h3>
          <div className="scrollable" style={{ maxHeight: 'calc(50vh - 100px)' }}>
            {ambulances.map(a => (
              <div key={a.id} style={{ padding: '10px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', marginBottom: '8px' }}>
                <p style={{ fontWeight: '600', color: a.available ? '#00FF00' : 'var(--accent-red)' }}>
                  {a.vehicle} - {a.driver}
                </p>
                <p style={{ fontSize: '0.7rem' }}>{a.available ? 'Available' : 'Busy'}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CENTER PANEL: MAP */}
      <div className="glass-card" style={{ position: 'relative', padding: '0', overflow: 'hidden', margin: '10px' }}>
        <MapContainer center={[12.9716, 77.5946]} zoom={13} style={{ height: '100%', width: '100%' }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          
          {emergencies.map(e => (
            <Marker key={e.id} position={[e.lat, e.lng]} icon={citizenIcon}>
              <Popup>
                <strong>{e.name}</strong><br/>
                Severity: {e.severity}<br/>
                Status: {e.status}
              </Popup>
            </Marker>
          ))}
          
          {nearbyHospitals.map((h, i) => (
            <Marker key={i} position={[h.lat, h.lng]} icon={hospitalIcon}>
              <Popup>{h.name}</Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* RIGHT PANEL: EMERGENCY LIST */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', margin: '10px' }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <List /> EMERGENCY LOG
        </h3>
        <div className="scrollable" style={{ flex: 1 }}>
          {emergencies.length === 0 ? (
            <p style={{ textAlign: 'center', marginTop: '20px' }}>Ready for Dispatch</p>
          ) : (
            emergencies.map(e => (
              <div 
                key={e.id} 
                onClick={() => handleCaseSelect(e)}
                className={`glass-card ${selectedCase?.id === e.id ? 'active' : ''}`}
                style={{ 
                  padding: '12px', 
                  marginBottom: '10px', 
                  cursor: 'pointer',
                  borderLeft: `4px solid ${e.severity === 'Critical' ? 'var(--accent-red)' : e.severity === 'Mid' ? 'var(--accent-orange)' : '#00FF00'}` 
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <p style={{ fontWeight: '700' }}>{e.id}</p>
                  <p style={{ fontSize: '0.6rem' }}>{e.timestamp}</p>
                </div>
                <p style={{ fontSize: '0.8rem', marginTop: '5px' }}>{e.message}</p>
                <p style={{ fontSize: '0.7rem', color: 'var(--accent-orange)', marginTop: '5px' }}>{e.status}</p>
                
                {selectedCase?.id === e.id && !e.assigned_to && (
                  <div style={{ marginTop: '10px' }}>
                    <p style={{ fontSize: '0.7rem', marginBottom: '5px' }}>Assign Unit:</p>
                    {ambulances.filter(a => a.available).map(a => (
                      <button 
                        key={a.id}
                        className="btn-primary" 
                        style={{ width: '100%', marginBottom: '5px', fontSize: '0.7rem' }}
                        onClick={() => manualAssign(e.id, a.id)}
                      >
                        {a.driver} ({a.vehicle})
                      </button>
                    ))}
                    
                    <div style={{ marginTop: '10px', borderTop: '1px solid var(--glass-border)', paddingTop: '10px' }}>
                      <p style={{ fontSize: '0.7rem', fontWeight: '600' }}><Hospital size={14} /> Nearby Hospitals (2KM):</p>
                      {nearbyHospitals.length === 0 ? <p style={{ fontSize: '0.6rem', color: 'gray' }}>None found within 2KM</p> : 
                        nearbyHospitals.map((h, i) => (
                          <p key={i} style={{ fontSize: '0.6rem', margin: '2px 0' }}>• {h.name}</p>
                        ))
                      }
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
