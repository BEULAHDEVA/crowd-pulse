import React, { useState, useEffect } from 'react';
import { getEmergencies, getResponders, assignResponder, chatWithCoordinator, updateStatus } from '../services/api';
import { Activity, ShieldCheck, Map as MapIcon, Send, MessageSquare, AlertCircle, CheckCircle } from 'lucide-react';
import ChatPanel from '../components/ChatPanel';
import MapView from '../components/MapView';
import EmergencyCard from '../components/EmergencyCard';
import { motion } from 'framer-motion';

const ControlRoom = () => {
  const [emergencies, setEmergencies] = useState({});
  const [responders, setResponders] = useState({});
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [eRes, rRes] = await Promise.all([getEmergencies(), getResponders()]);
      setEmergencies(eRes.data);
      setResponders(rRes.data);
    } catch (err) {
      console.error("Data fetch error", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleManualAssign = async (rid, responderId) => {
    if (responderId === 'Select Unit') return;
    try {
      await assignResponder({ req_id: rid, responder_id: responderId });
      fetchData();
    } catch (e) {
      console.error("Manual assignment failed", e);
    }
  };

  const handleResolve = async (rid, responderId) => {
    try {
      if (responderId) {
        await updateStatus({ req_id: rid, status: 'Case Closed', release_responder: responderId });
      } else {
        await updateStatus({ req_id: rid, status: 'Case Closed' });
      }
      fetchData();
    } catch (e) {
      console.error("Resolution failed", e);
    }
  };

  const activeCases = Object.values(emergencies).filter(e => e.status !== 'Case Closed').length;
  const availUnits = Object.values(responders).filter(r => r.status === 'Available').length;

  return (
    <div className="flex h-[88vh] gap-6 pb-4">
      {/* LEFT: Chat Panel (30%) */}
      <div className="w-[30%] h-full">
        <ChatPanel />
      </div>

      {/* RIGHT: Dashboard (70%) */}
      <div className="w-[70%] h-full flex flex-col gap-6 overflow-y-auto no-scrollbar pr-2">
        {/* TOP: Summary Cards */}
        <div className="grid grid-cols-2 gap-4">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass p-6 bg-gradient-to-br from-white/5 to-white/0 flex justify-between items-center group">
            <div>
              <div className="text-[10px] font-black tracking-[2px] text-white/40 uppercase mb-1">Active Incidents</div>
              <div className="text-4xl font-bold tracking-tighter text-[#FF2E2E] group-hover:scale-110 transition-transform origin-left">{activeCases}</div>
            </div>
            <div className="p-3 bg-red-400/10 rounded-xl">
               <AlertCircle className="text-[#FF2E2E]" size={32} />
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass p-6 bg-gradient-to-br from-white/5 to-white/0 flex justify-between items-center group">
            <div>
              <div className="text-[10px] font-black tracking-[2px] text-white/40 uppercase mb-1">Units Available</div>
              <div className="text-4xl font-bold tracking-tighter text-[#2ECC71] group-hover:scale-110 transition-transform origin-left">{availUnits}</div>
            </div>
            <div className="p-3 bg-green-400/10 rounded-xl">
               <ShieldCheck className="text-[#2ECC71]" size={32} />
            </div>
          </motion.div>
        </div>

        {/* MIDDLE: MAP */}
        <div className="w-full flex-grow glass relative overflow-hidden h-[400px]">
          <div className="absolute top-4 left-4 z-[500] bg-black/80 px-4 py-2 rounded-full border border-white/10 flex items-center space-x-2 text-[10px] font-bold tracking-widest uppercase text-white/60">
             <MapIcon size={12} className="text-[#FF6B00]" />
             <span>Sentinel Map v4.1 Active</span>
          </div>
          <MapView emergencies={emergencies} responders={responders} />
        </div>

        {/* BOTTOM: Emergency List */}
        <div className="w-full flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black tracking-[4px] text-white/30 uppercase pl-1">Transmission Stream</h2>
            <div className="h-[1px] flex-grow bg-white/5 mx-4" />
          </div>

          <div className="flex flex-col gap-3">
             {Object.entries(emergencies).reverse().map(([rid, req]) => (
               req.status !== 'Case Closed' && (
                 <EmergencyCard 
                   key={rid} 
                   id={rid} 
                   req={req} 
                   availUnits={Object.entries(responders).filter(([rid, r]) => r.status === 'Available').map(([rid, r]) => rid)}
                   onAssign={handleManualAssign}
                   onResolve={handleResolve}
                 />
               )
             ))}
             {activeCases === 0 && (
               <div className="flex flex-col items-center justify-center p-10 opacity-30 text-center">
                  <Activity size={48} className="animate-pulse mb-4" />
                  <div className="text-xs uppercase font-bold tracking-[3px]">Observation Node Stable</div>
               </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ControlRoom;
