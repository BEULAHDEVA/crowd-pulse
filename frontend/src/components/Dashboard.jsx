import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import EmergencyStatus from './EmergencyStatus';
import TrackingMap from './TrackingMap';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api';

export default function Dashboard() {
  const [state, setState] = useState({ emergencies: {}, responders: {} });

  useEffect(() => {
    const fetchState = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/status`);
        if (!response.ok) {
          throw new Error(`State request failed with ${response.status}`);
        }
        setState(await response.json());
      } catch {
        // Keep the last known state if the API is temporarily unavailable.
      }
    };

    fetchState();
    const intervalId = setInterval(fetchState, 2000);

    return () => clearInterval(intervalId);
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[calc(100vh-120px)]">
      <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-1 flex flex-col gap-6 h-full">
        <div className="glass rounded-2xl p-6 flex-1 overflow-y-auto">
          <h2 className="text-xl font-bold mb-6 text-purple-400 uppercase tracking-widest">Active Incidents</h2>
          <div className="space-y-4">
            {Object.entries(state.emergencies).map(([id, req]) => (
              <EmergencyStatus key={id} reqId={id} data={req} />
            ))}
            {Object.keys(state.emergencies).length === 0 && <p className="text-gray-500 text-center mt-10">No active incidents.</p>}
          </div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-2 glass rounded-2xl p-6 relative overflow-hidden h-full flex flex-col">
        <h2 className="text-xl font-bold mb-4 text-blue-400 uppercase tracking-widest">Live Field Tracking</h2>
        <div className="rounded-xl overflow-hidden flex-1 border border-white/10 relative z-0">
          <TrackingMap state={state} />
        </div>
      </motion.div>
    </div>
  );
}
