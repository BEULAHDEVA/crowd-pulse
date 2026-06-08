import React from 'react';
import { motion } from 'framer-motion';

export default function EmergencyStatus({ reqId, data }) {
  const getBadgeCol = (sev) => {
    if (sev === 'High') return 'bg-red-500/20 text-red-400 border-red-500/50';
    if (sev === 'Medium') return 'bg-orange-500/20 text-orange-400 border-orange-500/50';
    return 'bg-blue-500/20 text-blue-400 border-blue-500/50';
  };

  const stages = ['Intake', 'Fraud Check', 'Location Mapping', 'Severity Analysis', 'Resource Allocation', 'Dispatch & Tracking'];
  const severity = data.severity ?? 'Pending';
  const status = data.status ?? 'Unknown';
  const location = data.location ?? 'Unknown location';
  const description = data.description ?? 'No description provided';
  const curIdx = Math.max(stages.indexOf(data.agent_stage), 0);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-5 rounded-xl bg-black/40 border border-white/5 relative overflow-hidden group hover:border-purple-500/30 transition-colors">
      <div className="flex justify-between items-start mb-3">
        <h4 className="font-bold text-gray-200">{reqId}</h4>
        <div className="flex gap-2">
          <span className={`px-3 py-1 text-xs rounded-full border ${getBadgeCol(severity)} font-bold tracking-wide`}>{severity.toUpperCase()}</span>
          <span className="px-3 py-1 text-xs rounded-full border bg-white/10 text-gray-300 border-white/20 font-bold tracking-wide">{status}</span>
        </div>
      </div>
      <p className="text-sm text-gray-400 mb-4 truncate">{location} - {description}</p>

      <div className="mt-4 pt-4 border-t border-white/10">
        <p className="text-[10px] text-purple-300 font-bold tracking-wider mb-3 uppercase">AI Pipeline Stage Trace</p>
        <div className="flex items-center gap-1.5 w-full flex-wrap">
          {stages.map((stage, index) => (
            <div key={stage} className={`text-[9px] px-2 py-1 rounded border uppercase font-semibold tracking-wider ${index < curIdx ? 'bg-green-500/20 border-green-500/40 text-green-300' : index === curIdx ? 'bg-purple-500/20 border-purple-500/60 text-purple-300 animate-pulse' : 'bg-transparent border-white/10 text-gray-600'}`}>
              {stage}
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
