import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Truck, MapPin, AlertCircle, Send, CheckCircle, Navigation, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const api = axios.create({ baseURL: 'http://localhost:8000' });

const ResponderApp = () => {
    const [resId, setResId] = useState('amb_01');
    const [task, setTask] = useState(null);
    const [loc, setLoc] = useState({ lat: 12.98, lng: 77.65 });

    // Live Tracking System (Every 5 seconds)
    useEffect(() => {
        const interval = setInterval(() => {
            navigator.geolocation.getCurrentPosition(
                async (pos) => {
                    const newLoc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                    setLoc(newLoc);
                    await api.post('/location', { res_id: resId, ...newLoc });
                },
                (err) => console.log("Tracking error", err)
            );
        }, 5000);
        return () => clearInterval(interval);
    }, [resId]);

    // Live Task Fetching (Every 3 seconds)
    useEffect(() => {
        const fetchTask = async () => {
            const { data } = await api.get('/emergencies');
            const foundTask = Object.entries(data).find(([rid, req]) => req.assigned_to === resId && req.status !== 'Case Closed');
            setTask(foundTask ? { id: foundTask[0], ...foundTask[1] } : null);
        };
        fetchTask();
        const interval = setInterval(fetchTask, 3000);
        return () => clearInterval(interval);
    }, [resId]);

    const handleAction = async (newStatus, release = false) => {
        if (!task) return;
        await api.post('/update-status', { req_id: task.id, status: newStatus, release_responder: release ? resId : undefined });
    };

    return (
        <div className="min-h-screen bg-[#0B0B0B] text-white p-8 flex flex-col items-center pt-24 font-['Montserrat']">
            <div className="fixed top-0 left-0 right-0 h-16 bg-black/40 backdrop-blur-3xl border-b border-white/5 flex items-center justify-between px-10">
                <div className="flex items-center space-x-3 text-cyan-400 font-black tracking-[4px] uppercase text-xl"><Navigation /><span>UNIT TERMINAL</span></div>
                <select value={resId} onChange={e => setResId(e.target.value)} className="bg-white/5 border border-white/10 rounded-full px-5 py-2 text-[10px] font-black tracking-[3px] uppercase outline-none focus:border-cyan-400 transition-all cursor-pointer">
                    <option value="amb_01" className="bg-[#111]">Amb_01</option>
                    <option value="amb_02" className="bg-[#111]">Amb_02</option>
                    <option value="fire_01" className="bg-[#111]">Fire_01</option>
                </select>
            </div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass w-full max-w-2xl p-10 bg-white/[0.03] backdrop-blur-2xl rounded-[40px] border border-white/10 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-400 to-blue-600" />
                
                {!task ? (
                    <div className="flex flex-col items-center justify-center py-20 opacity-30 text-center">
                        <div className="w-24 h-24 mb-6 rounded-full border-4 border-white pb-3 flex items-center justify-center animate-pulse"><div className="w-10 h-1 bg-white" /></div>
                        <h2 className="text-xl font-black uppercase tracking-[6px]">Scanning Frequency</h2>
                        <p className="text-[10px] font-bold tracking-[2px] uppercase mt-2">No active mission broadcasts for your node</p>
                    </div>
                ) : (
                    <div className="space-y-10 animate-pulse-slow">
                        {task.status === 'Ambulance assigned' && (
                            <div className="bg-red-500 p-4 rounded-2xl flex items-center justify-center space-x-4 shadow-[0_0_50px_-10px_#FF2E2E] animate-bounce">
                                <AlertCircle className="text-white fill-white" />
                                <span className="text-xs font-black tracking-[4px] uppercase text-white">PRIORITY ALERT: MISSION ASSIGNED</span>
                            </div>
                        )}

                        <div className="space-y-8">
                            <div className="flex justify-between items-start">
                                <div>
                                    <div className="text-[10px] font-black tracking-[4px] uppercase text-red-500 mb-2">Active Task ID</div>
                                    <h1 className="text-5xl font-black tracking-tighter">{task.id}</h1>
                                </div>
                                <div className="px-6 py-2 rounded-full border border-red-500/30 text-red-500 text-[10px] font-black tracking-[3px] uppercase bg-red-500/10">Code Red</div>
                            </div>
                            
                            <div className="p-8 bg-white/5 rounded-[32px] border border-white/10 relative overflow-hidden group hover:border-cyan-400 transition-all">
                                <div className="absolute top-0 left-0 w-1.5 h-full bg-cyan-400" />
                                <div className="flex flex-col space-y-6">
                                    <div className="flex items-center space-x-4"><div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center group-hover:bg-cyan-400 group-hover:text-black transition-all"><MapPin size={18} /></div><div className="text-xl font-bold tracking-tight">{task.location}</div></div>
                                    <div className="p-6 bg-black/40 rounded-2xl border border-white/5 text-sm font-medium leading-relaxed tracking-wide text-white/70 italic">"{task.description}"</div>
                                </div>
                            </div>

                            <div className="flex flex-col gap-4">
                                {task.status === 'Ambulance assigned' ? (
                                    <div className="grid grid-cols-2 gap-4">
                                        <button onClick={() => handleAction('On the way')} className="py-5 bg-gradient-to-r from-green-400 to-cyan-500 text-black font-black uppercase tracking-[3px] text-xs rounded-2xl hover:scale-[1.03] transition-all shadow-[0_15px_40px_-10px_rgba(0,255,148,0.4)]">Accept Mission</button>
                                        <button onClick={() => handleAction('Request received', true)} className="py-5 bg-white/5 border border-white/10 text-white font-black uppercase tracking-[3px] text-xs rounded-2xl hover:bg-red-500/20 hover:border-red-500 transition-all">Decline</button>
                                    </div>
                                ) : task.status === 'On the way' ? (
                                    <button onClick={() => handleAction('Arrived')} className="w-full py-5 bg-cyan-400 text-black font-black uppercase tracking-[3px] text-xs rounded-2xl hover:scale-[1.02] shadow-[0_15px_40px_-10px_rgba(34,211,238,0.4)] transition-all">🚨 Confirm Arrival</button>
                                ) : task.status === 'Arrived' ? (
                                    <button onClick={() => handleAction('Case Closed', true)} className="w-full py-5 bg-green-400 text-black font-black uppercase tracking-[3px] text-xs rounded-2xl hover:scale-[1.02] shadow-[0_15px_40px_-10px_rgba(74,222,128,0.4)] transition-all">🏁 Finalize & Clear Case</button>
                                ) : null}
                            </div>
                        </div>
                    </div>
                )}
            </motion.div>
        </div>
    );
};
export default ResponderApp;
