import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Truck, CheckCircle, MoreHorizontal } from 'lucide-react';

const EmergencyCard = ({ id, req, availUnits, onAssign, onResolve }) => {
  const [selectedUnit, setSelectedUnit] = useState('Select Unit');

  return (
    <motion.div 
      initial={{ opacity: 0, x: -10 }} 
      animate={{ opacity: 1, x: 0 }} 
      layout
      className="glass p-5 border-none bg-white/[0.03] hover:bg-white/[0.08] transition-all relative group"
    >
      <div className="absolute top-0 left-0 w-[3px] h-full bg-[#FF2E2E]" />
      
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center space-x-3">
          <div className="h-8 w-8 rounded-lg bg-[#FF2E2E]/10 flex items-center justify-center border border-[#FF2E2E]/30 group-hover:bg-[#FF2E2E]/20 transition-all">
             <Truck className="text-[#FF2E2E]" size={16} />
          </div>
          <div>
            <div className="text-[10px] font-black tracking-[3px] text-[#FF2E2E] uppercase">Incident #{id}</div>
            <div className="text-[14px] font-extrabold tracking-tight">{req.location}</div>
          </div>
        </div>

        <div className={`px-4 py-1.5 rounded-full text-[9px] font-black tracking-[2.5px] uppercase border shadow-sm ${
           req.status.includes('Request received') ? 'bg-[#FF6B00]/10 text-[#FF6B00] border-[#FF6B00]/30' :
           req.status.includes('assigned') ? 'bg-[#00C3FF]/10 text-[#00C3FF] border-[#00C3FF]/30' :
           'bg-[#2ECC71]/10 text-[#2ECC71] border-[#2ECC71]/30'
         }`}>
          {req.status}
        </div>
      </div>

      <div className="mb-6">
        <div className="text-[11px] leading-relaxed font-medium text-white/50 bg-black/20 p-3 rounded-xl border border-white/5">
             "{req.description}"
        </div>
      </div>

      <div className="flex items-center gap-3">
        {!req.assigned_to ? (
          <>
            <div className="flex-grow">
               <select 
                 value={selectedUnit}
                 onChange={(e) => setSelectedUnit(e.target.value)}
                 className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-[10px] font-bold tracking-[2px] text-white/50 focus:outline-none focus:border-[#FF6B00] appearance-none cursor-pointer"
               >
                 <option value="Select Unit" className="bg-[#111]">Assign Unit...</option>
                 {availUnits.map(unit => (
                   <option key={unit} value={unit} className="bg-[#111]">{unit.toUpperCase()}</option>
                 ))}
               </select>
            </div>
            <button 
              onClick={() => onAssign(id, selectedUnit)}
              className="px-6 py-2.5 bg-gradient-to-r from-[#FF6B00] to-[#FF2E2E] rounded-xl text-xs font-black tracking-widest uppercase hover:scale-[1.05] transition-all"
            >
               Deploy
            </button>
          </>
        ) : (
          <div className="flex items-center justify-between w-full">
            <div className="text-[10px] font-bold tracking-[2px] text-white/30 uppercase flex items-center space-x-2">
               <div className="w-2 h-2 rounded-full bg-[#00C3FF] animate-pulse" />
               <span>Attached: {req.assigned_to.toUpperCase()}</span>
            </div>
            <button 
              onClick={() => onResolve(id, req.assigned_to)}
              className="px-6 py-2.5 bg-[#2ECC71]/10 border border-[#2ECC71]/40 text-[#2ECC71] rounded-xl text-xs font-black tracking-widest uppercase hover:bg-[#2ECC71] hover:text-white transition-all"
            >
               Clear Incident
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default EmergencyCard;
