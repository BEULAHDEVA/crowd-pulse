import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Truck, MapPin, CheckCircle, ExternalLink, List, Hospital, Navigation, Plus, Trash2, Activity } from 'lucide-react';

const API_BASE = "http://127.0.0.1:8000";
const RESPONDER_ID = 1;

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
    <div style={{ color: '#FF6B00', fontSize: '0.75rem', fontWeight: '700', letterSpacing: '1px' }}>RESPONDER</div>
  </div>
);

function App() {
  const [emergencies, setEmergencies] = useState([]);
  const [ambulances, setAmbulances] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [myTask, setMyTask] = useState(null);
  const [myStatus, setMyStatus] = useState(null);
  const [accepted, setAccepted] = useState(false);

  // Add ambulance form
  const [newDriver, setNewDriver] = useState('');
  const [newVehicle, setNewVehicle] = useState('');
  const [deleteId, setDeleteId] = useState('');

  useEffect(() => {
    fetchAll();
    const itv = setInterval(fetchAll, 4000);
    return () => clearInterval(itv);
  }, []);

  const fetchAll = async () => {
    try {
      const [emRes, ambRes, hospRes, respRes] = await Promise.all([
        axios.get(`${API_BASE}/emergencies`),
        axios.get(`${API_BASE}/ambulances`),
        axios.get(`${API_BASE}/hospitals`),
        axios.get(`${API_BASE}/responder/${RESPONDER_ID}`),
      ]);
      setEmergencies(emRes.data);
      setAmbulances(ambRes.data);
      setHospitals(hospRes.data);
      setMyStatus(respRes.data.responder);
      setMyTask(respRes.data.assigned_case);
    } catch (e) {
      console.error("API Error:", e.message);
    }
  };

  const handleAddAmbulance = async () => {
    if (!newDriver.trim()) return alert("Driver name required");
    try {
      await axios.post(`${API_BASE}/ambulance/add`, {
        driver: newDriver.trim(),
        vehicle: newVehicle.trim() || "KA-00-XX-0000",
      });
      setNewDriver(''); setNewVehicle('');
      fetchAll();
    } catch (e) { alert("Add failed: " + e.message); }
  };

  const handleDeleteAmbulance = async () => {
    const id = parseInt(deleteId);
    if (isNaN(id)) return alert("Enter a valid ambulance ID");
    try {
      await axios.post(`${API_BASE}/ambulance/delete`, { ambulance_id: id });
      setDeleteId('');
      fetchAll();
    } catch (e) { alert("Delete failed: " + e.message); }
  };

  const severityColor = (s) => s === 'Critical' ? '#FF4444' : s === 'Mid' ? '#FF6B00' : '#00FF88';

  const inputStyle = {
    background: '#111', border: '1px solid #333', color: 'white',
    padding: '8px 10px', borderRadius: '6px', fontSize: '0.75rem', width: '100%',
  };

  return (
    <div style={{ background: '#050505', color: 'white', minHeight: '100vh', display: 'flex', flexDirection: 'column', fontFamily: "'Montserrat', sans-serif" }}>
      <Header />

      {/* Stats Bar */}
      <div style={{
        display: 'flex', gap: '25px', padding: '10px 24px',
        background: 'rgba(255,107,0,0.04)', borderBottom: '1px solid rgba(255,107,0,0.1)',
        fontSize: '0.8rem',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Truck size={16} color="#FF6B00" />
          <span><strong>{ambulances.length}</strong> Ambulances</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Hospital size={16} color="#FF6B00" />
          <span><strong>{hospitals.length}</strong> Hospitals</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Activity size={16} color="#FF6B00" />
          <span><strong>{emergencies.length}</strong> Cases</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr 280px', flex: 1, overflow: 'hidden' }}>

        {/* LEFT: Session Cases */}
        <div style={{ borderRight: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', background: '#0A0A0A' }}>
          <div style={{ padding: '15px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: '#FF6B00' }}>
              <List size={16} /> SESSION CASES
            </h3>
          </div>
          <div className="scrollable" style={{ flex: 1, padding: '10px' }}>
            {emergencies.length === 0 && <p style={{ textAlign: 'center', opacity: 0.3, marginTop: '30px', fontSize: '0.8rem' }}>No cases yet</p>}
            {emergencies.map(e => (
              <div key={e.id} className="glass-card" style={{
                padding: '10px', marginBottom: '8px', fontSize: '0.75rem',
                borderLeft: `4px solid ${severityColor(e.severity)}`,
              }}>
                <div style={{ fontWeight: '700', marginBottom: '3px' }}>{e.id}</div>
                <div style={{ color: '#9CA3AF', fontSize: '0.7rem' }}>{e.name}</div>
                <div style={{ marginTop: '4px', color: '#FF6B00', fontSize: '0.7rem' }}>{e.severity} | {e.status}</div>
              </div>
            ))}
          </div>
        </div>

        {/* CENTER: Active Assignment */}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '30px' }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '480px', textAlign: 'center', padding: '40px 30px', border: '1px solid rgba(255,107,0,0.15)' }}>
            <Truck size={55} color="#FF6B00" style={{ margin: '0 auto 15px' }} />
            <h1 style={{ fontSize: '2.2rem', fontWeight: '800', margin: '0 0 5px', letterSpacing: '-1px', color: 'white' }}>
              {myStatus?.driver || "Unit 01"}
            </h1>
            <p style={{ color: '#9CA3AF', marginBottom: '30px', fontSize: '0.9rem' }}>
              Status: {myStatus?.available ? "AVAILABLE" : "ON MISSION"}
            </p>

            {myTask ? (
              <div style={{ background: 'rgba(255,107,0,0.03)', borderRadius: '20px', padding: '25px', border: '1px solid #FF6B00', textAlign: 'left' }}>
                <h2 style={{ fontSize: '1.2rem', fontWeight: '700', color: 'white', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Navigation size={20} color="#FF6B00" /> ACTIVE DISPATCH
                </h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <MapPin size={20} color="#FF4444" />
                  <span style={{ fontWeight: 'bold', fontSize: '1.05rem' }}>{myTask.name}</span>
                </div>
                <p style={{ fontSize: '0.85rem', color: '#9CA3AF', marginBottom: '8px' }}>
                  Severity: <span style={{ color: severityColor(myTask.severity), fontWeight: '700' }}>{myTask.severity}</span>
                </p>
                <p style={{ fontSize: '0.85rem', color: '#9CA3AF', marginBottom: '20px' }}>{myTask.message || "No details"}</p>

                {!accepted ? (
                  <button onClick={() => setAccepted(true)}
                    style={{ width: '100%', padding: '15px', background: '#FF6B00', color: 'white', border: 'none', borderRadius: '12px', fontSize: '1rem', fontWeight: '700', cursor: 'pointer' }}>
                    ACCEPT ASSIGNMENT
                  </button>
                ) : (
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: '#00FF88', fontWeight: '700', marginBottom: '15px' }}>
                      <CheckCircle size={22} /> EN ROUTE
                    </div>
                    <a href={`https://www.google.com/maps/dir/?api=1&destination=${myTask.lat},${myTask.lng}`}
                      target="_blank" rel="noreferrer"
                      style={{ display: 'block', textAlign: 'center', padding: '12px', background: 'rgba(255,255,255,0.05)', color: 'white', textDecoration: 'none', borderRadius: '10px', fontSize: '0.85rem', fontWeight: '600', border: '1px solid rgba(255,255,255,0.1)' }}>
                      <ExternalLink size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                      OPEN IN GOOGLE MAPS
                    </a>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ opacity: 0.2, padding: '40px 0' }}>
                <p style={{ fontSize: '1rem' }}>Waiting for dispatch...</p>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Fleet Management */}
        <div style={{ borderLeft: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', background: '#0A0A0A' }}>
          <div style={{ padding: '15px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: '#FF6B00' }}>
              <Truck size={16} /> FLEET MANAGEMENT
            </h3>
          </div>
          <div className="scrollable" style={{ flex: 1, padding: '12px' }}>

            {/* Add Ambulance */}
            <div style={{ marginBottom: '15px', padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)' }}>
              <h4 style={{ fontSize: '0.75rem', color: '#00FF88', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Plus size={14} /> ADD AMBULANCE
              </h4>
              <input style={{ ...inputStyle, marginBottom: '6px' }} placeholder="Driver Name" value={newDriver} onChange={e => setNewDriver(e.target.value)} />
              <input style={{ ...inputStyle, marginBottom: '8px' }} placeholder="Vehicle (e.g. KA-01-XX-1234)" value={newVehicle} onChange={e => setNewVehicle(e.target.value)} />
              <button onClick={handleAddAmbulance}
                style={{ width: '100%', padding: '8px', background: '#00FF88', color: '#000', border: 'none', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '700', cursor: 'pointer' }}>
                ADD TO FLEET
              </button>
            </div>

            {/* Delete Ambulance */}
            <div style={{ marginBottom: '15px', padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)' }}>
              <h4 style={{ fontSize: '0.75rem', color: '#FF4444', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Trash2 size={14} /> REMOVE AMBULANCE
              </h4>
              <input style={{ ...inputStyle, marginBottom: '8px' }} placeholder="Ambulance ID (e.g. 1)" value={deleteId} onChange={e => setDeleteId(e.target.value)} />
              <button onClick={handleDeleteAmbulance}
                style={{ width: '100%', padding: '8px', background: '#FF4444', color: 'white', border: 'none', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '700', cursor: 'pointer' }}>
                REMOVE FROM FLEET
              </button>
            </div>

            {/* Fleet List */}
            <h4 style={{ fontSize: '0.7rem', color: '#9CA3AF', marginBottom: '8px' }}>CURRENT FLEET</h4>
            {ambulances.map(a => (
              <div key={a.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '8px', background: 'rgba(255,255,255,0.02)', fontSize: '0.7rem',
                marginBottom: '4px', borderRadius: '6px',
              }}>
                <div>
                  <span style={{ fontWeight: '700' }}>#{a.id}</span> {a.driver}
                  <div style={{ fontSize: '0.6rem', color: '#666' }}>{a.vehicle}</div>
                </div>
                <span style={{ color: a.available ? '#00FF88' : '#FF4444', fontWeight: '700', fontSize: '0.65rem' }}>
                  {a.available ? 'IDLE' : 'BUSY'}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

export default App;
