import React, { useState, useEffect } from 'react';
import { reportEmergency, getActiveEmergency } from '../services/api';
import { ShieldAlert, MapPin, User, Send, Truck, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Citizen = () => {
  const [formData, setFormData] = useState({ name: '', description: '', location: 'Bengaluru Central' });
  const [activeReqId, setActiveReqId] = useState(null);
  const [statusRecord, setStatusRecord] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await reportEmergency(formData);
      setActiveReqId(data.id);
    } catch (err) {
      console.error(err);
      alert("Reporting failed. Local node offline.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let interval;
    if (activeReqId) {
      const fetchStatus = async () => {
        try {
          const { data } = await getActiveEmergency(activeReqId);
          setStatusRecord(data);
        } catch (e) {
          console.error("Poller failure", e);
        }
      };
      fetchStatus();
      interval = setInterval(fetchStatus, 3000);
    }
    return () => clearInterval(interval);
  }, [activeReqId]);

  return (
    <div className="flex flex-col items-center pt-10 min-h-[90vh]">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass w-full max-w-xl p-8 relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#FF6B00] to-[#FF2E2E]" />
        
        <h1 className="text-4xl font-extrabold text-center text-gradient mb-2">
          REQUEST HELP
        </h1>
        <p className="text-white/40 text-center mb-10 text-sm font-medium tracking-widest uppercase">
          Autonomous AI Response System
        </p>

        {!activeReqId ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/50 tracking-widest flex items-center space-x-2">
                <User size={14} className="text-[#FF6B00]" />
                <span>CITIZEN IDENTITY</span>
              </label>
              <input 
                type="text" 
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/20 focus:outline-none focus:border-[#FF6B00] transition-all"
                placeholder="Enter full name"
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-white/50 tracking-widest flex items-center space-x-2">
                <ShieldAlert size={14} className="text-[#FF2E2E]" />
                <span>INCIDENT DETAILS</span>
              </label>
              <textarea 
                required
                className="w-full h-32 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/20 focus:outline-none focus:border-[#FF6B00] transition-all"
                placeholder="Briefly describe the emergency Situation..."
                onChange={(e) => setFormData({...formData, description: e.target.value})}
              ></textarea>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-white/50 tracking-widest flex items-center space-x-2">
                <MapPin size={14} className="text-[#00C3FF]" />
                <span>LOCATION ZONE</span>
              </label>
              <select 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#FF6B00] transition-all appearance-none"
                onChange={(e) => setFormData({...formData, location: e.target.value})}
              >
                 {["Bengaluru Central", "Bengaluru East", "Bengaluru West", "Bengaluru North", "Bengaluru South", "Marathahalli", "Whitefield", "Indiranagar", "Jayanagar", "HSR Layout"].map(loc => (
                   <option key={loc} value={loc}>{loc}</option>
                 ))}
              </select>
            </div>

            <button 
              disabled={loading}
              className="w-full py-4 rounded-xl font-bold tracking-widest uppercase bg-gradient-to-r from-[#FF6B00] to-[#FF2E2E] hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 shadow-glow-primary flex items-center justify-center space-x-2"
            >
              {loading ? <span>DISPATCHING...</span> : <><Send size={18} /><span>Request Assistance</span></>}
            </button>
          </form>
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            <div className="bg-green-500/10 border border-green-500/20 p-4 rounded-xl flex items-center space-x-4">
              <CheckCircle className="text-green-500" />
              <div className="text-sm font-semibold text-green-500">REQUEST BROADCAST SUCCESSFUL</div>
            </div>

            <div className="p-6 bg-white/5 border border-white/10 rounded-2xl relative">
              <div className="text-xs font-bold text-white/30 uppercase tracking-[3px] mb-4">Live Dispatch Stream</div>
              
              <div className="flex items-center space-x-4 mb-6">
                 <div className="w-10 h-10 rounded-full bg-[#FF6B00]/20 flex items-center justify-center">
                    <Truck className="text-[#FF6B00]" />
                 </div>
                 <div>
                    <div className="text-md font-bold tracking-tight">Active ID: {statusRecord?.id}</div>
                    <div className="text-xs text-white/40 tracking-wider font-semibold">Location Zone: {statusRecord?.location}</div>
                 </div>
              </div>

              <div className="flex items-center space-x-3 mb-8">
                 <span className={`px-4 py-1.5 rounded-full text-[10px] font-black tracking-[2px] uppercase whitespace-nowrap ${
                   statusRecord?.status.includes('Request received') ? 'bg-[#FF6B00]/20 text-[#FF6B00] border border-[#FF6B00]/40' :
                   statusRecord?.status.includes('assigned') ? 'bg-[#00C3FF]/20 text-[#00C3FF] border border-[#00C3FF]/40' :
                   'bg-[#2ECC71]/20 text-[#2ECC71] border border-[#2ECC71]/40'
                 }`}>
                   {statusRecord?.status}
                 </span>
                 <div className="w-full h-[1px] bg-white/10" />
              </div>

              {statusRecord?.assigned_to && (
                <div className="text-xs font-medium text-white/60 bg-black/40 p-3 rounded-lg border border-white/5 inline-block">
                  <span className="text-[#00C3FF] font-bold">● UNIT ATTACHED: </span> {statusRecord.assigned_to}
                </div>
              )}
            </div>
            
            <button 
              onClick={() => setActiveReqId(null)}
              className="text-xs font-bold text-white/30 hover:text-[#FF6B00] transition-colors tracking-widest uppercase cursor-pointer"
            >
               Return to Main terminal
            </button>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default Citizen;
