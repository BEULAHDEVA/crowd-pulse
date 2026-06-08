import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { User, ShieldAlert, MapPin, Send, Truck } from 'lucide-react';
import { motion } from 'framer-motion';

const api = axios.create({ baseURL: 'http://localhost:8000' });

const CitizenApp = () => {
  const [formData, setFormData] = useState({ name: '', description: '', location: 'Bengaluru Central', lat: 12.97, lng: 77.59 });
  const [activeReqId, setActiveReqId] = useState(null);
  const [report, setReport] = useState(null);

  // Capture Live Location on component load
  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => setFormData(prev => ({ ...prev, lat: pos.coords.latitude, lng: pos.coords.longitude })),
      (err) => console.log("Standard Bengaluru coordinates used", err)
    );
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { data } = await api.post('/emergency', formData);
    setActiveReqId(data.id);
  };

  useEffect(() => {
    if (activeReqId) {
      const poll = setInterval(async () => {
        const { data } = await api.get(`/emergency/${activeReqId}`);
        setReport(data);
      }, 3000);
      return () => clearInterval(poll);
    }
  }, [activeReqId]);

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-white p-8 flex justify-center pt-20">
      <div className="fixed top-0 left-0 right-0 h-16 bg-black/40 backdrop-blur-3xl border-b border-white/5 flex items-center px-10">
         <span className="font-extrabold text-xl tracking-[4px] bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent uppercase">CITIZEN NODE</span>
      </div>

      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass w-full max-w-lg p-10 bg-white/[0.03] backdrop-blur-2xl rounded-[32px] border border-white/10 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 to-red-500" />
        <h1 className="text-3xl font-black text-center mb-10 tracking-tighter">EMERGENCY ASSISTANCE</h1>
        
        {!activeReqId ? (
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="text-[10px] font-bold tracking-[3px] uppercase text-white/30 flex items-center space-x-2"><User size={12}/><span>IDENTITY</span></label>
              <input type="text" required placeholder="Full Name" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-orange-500 font-bold" onChange={e => setFormData({...formData, name: e.target.value})}/>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold tracking-[3px] uppercase text-white/30 flex items-center space-x-2"><ShieldAlert size={12}/><span>URGENCY REPORT</span></label>
              <textarea required placeholder="Describe the crisis..." className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 h-32 outline-none focus:border-orange-500 font-bold" onChange={e => setFormData({...formData, description: e.target.value})}/>
            </div>
            <button className="w-full py-5 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl font-black uppercase text-xs tracking-[4px] shadow-[0_15px_40px_-10px_rgba(255,107,0,0.4)] hover:scale-[1.02] active:scale-95 transition-all">Broadcast SOS</button>
          </form>
        ) : (
          <div className="text-center space-y-8">
            <div className="p-8 bg-white/5 rounded-3xl border border-white/10">
              <div className="text-[10px] font-bold tracking-[4px] uppercase mb-4 text-white/20">Satellite Channel Active</div>
              <div className="text-4xl font-black text-orange-500 tracking-tighter mb-2">{report?.status.toUpperCase()}</div>
              <div className="w-full h-1 bg-white/10 rounded-full mb-6 relative overflow-hidden"><div className="absolute top-0 left-0 h-full bg-orange-500 w-[60%] animate-ping opacity-20" /></div>
              {report?.assigned_to && (
                <div className="flex items-center justify-center space-x-3 text-cyan-400 font-bold text-sm bg-cyan-400/10 p-4 rounded-2xl border border-cyan-400/20">
                   <Truck /> <span>Unit {report.assigned_to.toUpperCase()} is responding</span>
                </div>
              )}
            </div>
            <button onClick={() => setActiveReqId(null)} className="text-[10px] tracking-[4px] uppercase text-white/30 hover:text-white transition-all font-bold">Return to Scanner</button>
          </div>
        )}
      </motion.div>
    </div>
  );
};
export default CitizenApp;
