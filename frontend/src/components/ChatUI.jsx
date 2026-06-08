import React, { useState } from 'react';
import { motion } from 'framer-motion';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api';

export default function ChatUI() {
  const [form, setForm] = useState({ location: '', description: '' });
  const [status, setStatus] = useState(null);

  const report = async () => {
    if (!form.location || !form.description) {
      alert('All fields are required!');
      return;
    }

    setStatus('Broadcasting to Coordinator AI...');

    try {
      const response = await fetch(`${API_BASE_URL}/emergency`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: 'cit_session', ...form }),
      });

      if (!response.ok) {
        throw new Error(`Emergency request failed with ${response.status}`);
      }

      setStatus('SOS Broadcasted! Wait for Agentic Pipeline Tracking...');
      setForm({ location: '', description: '' });
    } catch {
      setStatus('Protocol Error. Check Backend Connection.');
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-10 h-full flex flex-col justify-center">
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass rounded-3xl p-10">
        <h2 className="text-3xl font-bold text-center mb-8 bg-clip-text text-transparent bg-gradient-to-r from-red-400 to-purple-500 uppercase tracking-widest">
          Citizen SOS Hub
        </h2>
        <div className="space-y-6">
          <div>
            <label className="block text-gray-400 mb-2 font-semibold tracking-wider">LOCATION</label>
            <input
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-purple-500 transition-colors"
              placeholder="e.g. IT Park, Block B"
            />
          </div>
          <div>
            <label className="block text-gray-400 mb-2 font-semibold tracking-wider">INCIDENT DETAILS</label>
            <textarea
              rows="4"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-purple-500 transition-colors resize-none"
              placeholder="Describe the situation for the AI..."
            />
          </div>
          <button
            onClick={report}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 font-bold text-lg hover:from-purple-500 hover:to-blue-500 transition-all transform hover:scale-[1.02] tracking-widest mt-4"
          >
            DEPLOY EMERGENCY PIPELINE
          </button>

          {status && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`text-center font-bold tracking-widest mt-6 ${status.includes('Error') ? 'text-red-400' : 'text-green-400 animate-pulse'}`}>
              {status}
            </motion.p>
          )}
        </div>
      </motion.div>
    </div>
  );
}
