import React, { useState, useEffect, useRef } from 'react';
import { getEmergencies, getResponders, updateStatus } from '../services/api';
import { Truck, MapPin, AlertTriangle, CheckCircle, Bell, XCircle } from 'lucide-react';
import MapView from '../components/MapView';
import { motion, AnimatePresence } from 'framer-motion';

const Responder = () => {
  const [resId, setResId] = useState('amb_01');
  const [assignedTask, setAssignedTask] = useState(null);
  const [responders, setResponders] = useState({});
  const audioRef = useRef(null);

  const fetchData = async () => {
    try {
      const [eRes, rRes] = await Promise.all([getEmergencies(), getResponders()]);
      const tasks = Object.entries(eRes.data).filter(([rid, req]) => 
        req.assigned_to === resId && req.status !== 'Case Closed'
      );
      setAssignedTask(tasks.length ? { id: tasks[0][0], ...tasks[0][1] } : null);
      setResponders(rRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 4000);
    return () => clearInterval(interval);
  }, [resId]);

  useEffect(() => {
    if (assignedTask && assignedTask.status === 'Ambulance assigned') {
       if (audioRef.current) {
          audioRef.current.play().catch(e => console.log("Audio autoplay blocked"));
       }
    }
  }, [assignedTask]);

  const handleAction = async (status, release = false) => {
    if (!assignedTask) return;
    try {
      await updateStatus({ 
        req_id: assignedTask.id, 
        status: status, 
        release_responder: release ? resId : undefined 
      });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="flex flex-col h-[88vh] gap-6">
      <audio ref={audioRef} src="/siren.mp3" loop />

      <div className="flex items-center justify-between glass p-2 rounded-full px-6 bg-white/5 border-white/10 shrink-0">
         <div className="flex items-center space-x-3 text-[#FF6B00]">
            <Truck size={18} />
            <span className="text-xs font-black tracking-[3px] uppercase">Unit Console</span>
         </div>
         <select 
           value={resId} 
           onChange={(e) => setResId(e.target.value)}
           className="bg-transparent text-xs font-black tracking-widest uppercase focus:outline-none cursor-pointer hover:text-white/80"
         >
           <option value="amb_01" className="bg-[#111]">Amb 01 (East)</option>
           <option value="amb_02" className="bg-[#111]">Amb 02 (North)</option>
           <option value="fire_01" className="bg-[#111]">Fire 01 (West)</option>
         </select>
      </div>

      <div className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-6 min-h-0 overflow-hidden">
        {/* LEFT: Task Control */}
        <div className="flex flex-col gap-6 overflow-y-auto no-scrollbar pb-6">
          <AnimatePresence mode="wait">
            {!assignedTask ? (
              <motion.div 
                key="idle"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="h-full glass flex flex-col items-center justify-center p-12 text-center"
              >
                 <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-6 relative">
                    <div className="absolute inset-0 rounded-full border border-white/10 animate-ping opacity-20" />
                    <Bell className="text-white/20" size={40} />
                 </div>
                 <h2 className="text-2xl font-black tracking-tight mb-2">SCANNING FREQUENCIES</h2>
                 <p className="text-white/30 text-sm font-medium tracking-wide uppercase">No active emergency tasks assigned to your Unit node</p>
              </motion.div>
            ) : (
              <motion.div 
                key="task"
                initial={{ opacity: 0, scale: 1.02 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col gap-6"
              >
                {/* ALERT BANNER */}
                {assignedTask.status === 'Ambulance assigned' && (
                  <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1.5 }} className="bg-[#FF2E2E] p-4 rounded-xl flex items-center justify-center space-x-4 shadow-[0_0_40px_-10px_#FF2E2E] relative overflow-hidden">
                     <AlertTriangle className="text-white fill-white animate-bounce" size={24} />
                     <span className="text-xs font-black tracking-[4px] uppercase text-white drop-shadow-md">Priority Emergency Code Red</span>
                  </motion.div>
                )}

                <div className="glass p-8 relative overflow-hidden flex-grow group">
                   <div className="absolute top-0 left-0 w-1.5 h-full bg-[#FF2E2E]" />
                   <div className="flex justify-between items-start mb-8">
                      <div>
                        <div className="text-[10px] font-black tracking-[3px] text-[#FF2E2E] uppercase mb-1">Active Mission ID</div>
                        <h2 className="text-4xl font-black tracking-tighter">{assignedTask.id}</h2>
                      </div>
                      <div className="px-5 py-1.5 rounded-full bg-red-400/10 text-[#FF2E2E] text-[10px] font-black tracking-widest self-center border border-red-500/30">
                         {assignedTask.severity || 'UNKNOWN'}
                      </div>
                   </div>

                   <div className="space-y-6">
                      <div className="flex items-start space-x-4 group/item">
                         <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center group-hover/item:border-[#FF6B00] transition-colors">
                            <MapPin className="text-[#FF6B00]" size={18} />
                         </div>
                         <div className="flex-grow">
                            <div className="text-[10px] font-black tracking-[2px] text-white/30 uppercase mb-1">Target Coordinates</div>
                            <div className="text-lg font-bold tracking-tight">{assignedTask.location}</div>
                         </div>
                      </div>

                      <div className="p-6 bg-white/5 border border-white/10 rounded-2xl relative">
                         <div className="text-[10px] font-black tracking-[2px] text-white/30 uppercase mb-2">Intelligence Briefing</div>
                         <div className="text-sm font-medium leading-relaxed text-white/80">{assignedTask.description}</div>
                      </div>
                   </div>

                   <div className="mt-10 pt-10 border-t border-white/5 space-y-4">
                      {assignedTask.status === 'Ambulance assigned' ? (
                        <div className="grid grid-cols-2 gap-4">
                           <button 
                             onClick={() => handleAction('On the way')}
                             className="py-4 bg-gradient-to-r from-[#00FF94] to-[#00C3FF] rounded-xl text-black font-black text-xs tracking-[2px] uppercase hover:scale-[1.02] shadow-[0_10px_30px_-10px_rgba(0,255,148,0.4)] transition-all"
                           >
                              Accept Mission
                           </button>
                           <button 
                             onClick={() => handleAction('Request received', true)}
                             className="py-4 glass rounded-xl text-white/60 font-black text-xs tracking-[2px] uppercase border-white/10 hover:border-red-500/50 hover:text-red-500 transition-all"
                           >
                              Reject
                           </button>
                        </div>
                      ) : assignedTask.status === 'On the way' ? (
                        <button 
                          onClick={() => handleAction('Arrived')}
                          className="w-full py-4 bg-[#FF6B00] rounded-xl text-white font-black text-xs tracking-[2px] uppercase shadow-glow-primary hover:scale-[1.02] transition-all"
                        >
                           Arrive at Site
                        </button>
                      ) : assignedTask.status === 'Arrived' ? (
                        <button 
                          onClick={() => handleAction('Case Closed', true)}
                          className="w-full py-4 bg-[#2ECC71] rounded-xl text-white font-black text-xs tracking-[2px] uppercase hover:scale-[1.02] transition-all shadow-[0_10px_30px_-10px_rgba(46,204,113,0.4)]"
                        >
                           Resolve Incident
                        </button>
                      ) : null}
                   </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* RIGHT: MAP tracking */}
        <div className="h-full glass overflow-hidden relative group">
           <div className="absolute top-4 left-4 z-[500] bg-black/80 px-4 py-2 rounded-full border border-white/10 flex items-center space-x-2 text-[10px] font-bold tracking-widest uppercase text-white/60">
             <MapIcon size={12} className="text-[#FF6B00]" />
             <span>Sentinel Map v4.1 Active</span>
          </div>
          <MapView emergencies={assignedTask ? { [assignedTask.id]: assignedTask } : {}} responders={responders} focusId={resId} />
        </div>
      </div>
    </div>
  );
};

export default Responder;
