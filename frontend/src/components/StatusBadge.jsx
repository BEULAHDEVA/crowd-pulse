import React from 'react';

const StatusBadge = ({ status }) => {
  const getStyle = () => {
    const s = status.toLowerCase();
    if (s.includes('request received')) return 'bg-orange-500/10 text-orange-500 border-orange-500/30';
    if (s.includes('assigned')) return 'bg-blue-500/10 text-blue-500 border-blue-500/30';
    if (s.includes('way')) return 'bg-green-500/10 text-green-500 border-green-500/30';
    if (s.includes('arrived')) return 'bg-green-600/20 text-green-400 border-green-500/50';
    if (s.includes('closed')) return 'bg-gray-500/10 text-gray-500 border-gray-500/30';
    return 'bg-white/5 text-white/50 border-white/10';
  };

  return (
    <span className={`px-4 py-1.5 rounded-full text-[9px] font-black tracking-[2px] uppercase border shadow-sm ${getStyle()}`}>
      {status}
    </span>
  );
};

export default StatusBadge;
