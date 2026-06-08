import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { ShieldAlert, Map, AlertCircle, Send, MessageCircle, Activity, HeartPulse } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { motion, AnimatePresence } from 'framer-motion';

const api = axios.create({ baseURL: 'http://localhost:8000' });
const SIREN_URL = "https://www.soundjay.com/buttons/sounds/beep-07.mp3"; // Placeholder siren

const markerShadow = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png';
const EMERGENCY_ICON = new L.Icon({ iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png', shadowUrl: markerShadow, iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41] });
const AMBULANCE_ICON = new L.Icon({ iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png', shadowUrl: markerShadow, iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41] });

const ControlRoom = () => {
    const [emergencies, setEmergencies] = useState({});
    const [responders, setResponders] = useState({});
    const [messages, setMessages] = useState([{ role: 'assistant', content: "Coordinator Online. Scanning..." }]);
    const [input, setInput] = useState('');
    const prevEmergenciesCount = useRef(0);
    const audioRef = useRef(new Audio(SIREN_URL));

    const fetchData = async () => {
        try {
            const [eRes, rRes] = await Promise.all([api.get('/emergencies'), api.get('/responders')]);
            const eData = eRes.data;
            const currentCount = Object.keys(eData).length;
            if (currentCount > prevEmergenciesCount.current) {
                audioRef.current.play().catch(e => console.log("Siren blocked"));
            }
            prevEmergenciesCount.current = currentCount;
            setEmergencies(eData);
            setResponders(rRes.data);
        } catch (e) { console.log(e); }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 3000);
        return () => clearInterval(interval);
    }, []);

    const handleChat = async (e) => {
        e.preventDefault();
        const userMsg = { role: 'user', content: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        const { data } = await api.post('/chat', { query: input });
        setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
    };

    const activeCases = Object.values(emergencies).filter(e => e.status !== 'Case Closed').length;

    return (
        <div className="min-h-screen bg-[#0B0B0B] text-white flex flex-col pt-16 font-['Montserrat']">
            <nav className="fixed top-0 left-0 right-0 h-16 bg-black/40 backdrop-blur-3xl border-b border-white/5 flex items-center justify-between px-10 z-[2000]">
                <div className="flex items-center space-x-3 text-orange-500 font-black tracking-[4px] uppercase text-xl"><HeartPulse /><span>COMMAND SYSTEM</span></div>
                <div className="flex items-center space-x-2 text-[10px] uppercase tracking-widest text-[#2ecc71] font-bold"><div className="w-2 h-2 rounded-full bg-[#2ecc71] animate-pulse" /><span>Operational v6.2.1</span></div>
            </nav>

            <div className="flex-grow flex p-6 gap-6 h-[calc(100vh-64px)] overflow-hidden">
                {/* LEFT: Chat Panel (AI Coordinator) */}
                <div className="w-1/3 flex flex-col bg-white/[0.03] backdrop-blur-2xl border border-white/10 rounded-[32px] overflow-hidden flex-shrink-0">
                    <div className="p-6 border-b border-white/5 flex items-center space-x-3 text-orange-500 font-bold uppercase tracking-[4px] text-xs"><MessageCircle size={14} /><span>Coordinator Channel</span></div>
                    <div className="flex-grow overflow-y-auto p-4 space-y-4 no-scrollbar">
                        {messages.map((m, idx) => (
                            <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] p-4 rounded-3xl text-xs font-bold leading-relaxed tracking-wider shadow-md ${m.role === 'user' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' : 'bg-white/5 text-white/70 border border-white/10'}`} style={{borderRadius: m.role === 'user' ? '24px 24px 0 24px' : '24px 24px 24px 0'}}>{m.content}</div>
                            </div>
                        ))}
                    </div>
                    <form onSubmit={handleChat} className="p-4 bg-white/5 border-t border-white/5 relative flex items-center">
                        <input value={input} onChange={e => setInput(e.target.value)} placeholder="Enter command..." className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-xs font-bold tracking-widest outline-none focus:border-orange-500 transition-all font-sans" />
                        <button className="absolute right-8 text-orange-500/50 hover:text-orange-500 transition-colors"><Send size={18} /></button>
                    </form>
                </div>

                {/* RIGHT: LIVE MAP & Dashboard */}
                <div className="flex-grow flex flex-col gap-6 overflow-hidden">
                    <div className="flex gap-4 scroll-hidden">
                        <div className="bg-white/5 p-6 rounded-[28px] border border-white/10 flex-grow text-center flex flex-col justify-center items-center backdrop-blur-3xl"><div className="text-[10px] font-bold uppercase tracking-[4px] text-white/30 mb-2">Active Emergencies</div><div className="text-4xl font-black text-red-500 tracking-tighter">{activeCases}</div></div>
                        <div className="bg-white/5 p-6 rounded-[28px] border border-white/10 flex-grow text-center flex flex-col justify-center items-center backdrop-blur-3xl"><div className="text-[10px] font-bold uppercase tracking-[4px] text-white/30 mb-2">Ready Units</div><div className="text-4xl font-black text-cyan-400 tracking-tighter">{Object.values(responders).filter(r => r.status === 'Available').length}</div></div>
                    </div>

                    <div className="flex-grow bg-white/5 rounded-[32px] border border-white/10 overflow-hidden relative shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)]">
                        <div className="absolute top-4 left-4 z-[1000] flex items-center space-x-2 bg-black/80 px-4 py-2 rounded-full border border-white/10 text-[9px] font-black tracking-[4px] uppercase text-white/60"><Activity size={12} className="text-orange-500" /><span>SENTINEL MAP v4.0 Active</span></div>
                        <MapContainer center={[12.9716, 77.5946]} zoom={12} style={{ height: '100%', width: '100%', outline: 'none' }}>
                            <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                            {Object.entries(emergencies).map(([id, req]) => req.status !== 'Case Closed' && (<Marker key={id} position={[req.lat, req.lng]} icon={EMERGENCY_ICON}><Popup><div className="font-bold text-red-500 uppercase tracking-widest text-[10px]">SOS {id}</div><div className="text-[10px] mt-1 font-bold">{req.description}</div></Popup></Marker>))}
                            {Object.entries(responders).map(([id, res]) => (<Marker key={id} position={[res.lat, res.lng]} icon={AMBULANCE_ICON}><Popup><div className="font-bold text-orange-500 uppercase tracking-widest text-[10px]">Unit {id.toUpperCase()}</div><div className="text-[10px] mt-1 font-bold">{res.status}</div></Popup></Marker>))}
                        </MapContainer>
                    </div>

                    <div className="h-1/3 bg-white/5 rounded-[32px] border border-white/10 overflow-y-auto p-6 no-scrollbar backdrop-blur-3xl scroll-hidden">
                        <div className="text-[10px] font-black uppercase tracking-[4px] text-white/20 mb-6 border-b border-white/5 pb-4">Incident Feed Stream</div>
                        <div className="space-y-3">
                            {Object.entries(emergencies).reverse().map(([rid, req]) => req.status !== 'Case Closed' && (
                                <div key={rid} className="flex items-center justify-between p-4 bg-white/[0.03] border border-white/5 rounded-[22px] hover:bg-white/[0.08] transition-all group">
                                    <div className="flex items-center space-x-4">
                                        <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500 group-hover:scale-110 transition-transform"><ShieldAlert size={18} /></div>
                                        <div><div className="text-[10px] font-black tracking-[2px] text-red-500 uppercase">{rid}</div><div className="text-sm font-bold tracking-tight text-white/90">{req.location}</div></div>
                                    </div>
                                    <div className="px-5 py-2 rounded-full border border-orange-500/20 text-[9px] font-black tracking-[3px] uppercase text-orange-500 bg-orange-500/10 group-hover:bg-orange-500 group-hover:text-black transition-all cursor-pointer">Dispatch AI</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
export default ControlRoom;
