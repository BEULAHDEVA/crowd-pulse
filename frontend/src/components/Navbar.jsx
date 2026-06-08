import React from 'react';
import { NavLink } from 'react-router-dom';
import { HeartPulse, LayoutDashboard, Truck } from 'lucide-react';

const Navbar = () => {
  return (
    <nav className="fixed top-0 left-0 right-0 h-16 bg-black/40 backdrop-blur-2xl border-b border-white/10 z-[1000] flex items-center justify-between px-8">
      <div className="flex items-center space-x-2">
        <HeartPulse className="text-[#FF6B00] w-8 h-8" />
        <span className="font-extrabold text-2xl tracking-[2px] bg-gradient-to-r from-[#FF6B00] to-[#FF2E2E] bg-clip-text text-transparent">
          CROWDPULSE
        </span>
      </div>
      
      <div className="flex items-center space-x-6">
        <NavLink 
          to="/citizen" 
          className={({ isActive }) => 
            `flex items-center space-x-2 transition-all duration-300 hover:text-[#FF6B00] ${isActive ? 'text-[#FF6B00] font-semibold underline underline-offset-8 decoration-2' : 'text-white/60'}`
          }
        >
          <span className="text-sm tracking-widest uppercase">Report</span>
        </NavLink>
        
        <NavLink 
          to="/control-room" 
          className={({ isActive }) => 
            `flex items-center space-x-2 transition-all duration-300 hover:text-[#FF6B00] ${isActive ? 'text-[#FF6B00] font-semibold underline underline-offset-8 decoration-2' : 'text-white/60'}`
          }
        >
          <span className="text-sm tracking-widest uppercase">Dashboard</span>
        </NavLink>

        <NavLink 
          to="/responder" 
          className={({ isActive }) => 
            `flex items-center space-x-2 transition-all duration-300 hover:text-[#FF6B00] ${isActive ? 'text-[#FF6B00] font-semibold underline underline-offset-8 decoration-2' : 'text-white/60'}`
          }
        >
          <span className="text-sm tracking-widest uppercase">Unit Terminal</span>
        </NavLink>
      </div>

      <div className="hidden md:flex items-center space-x-2 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
        <span className="text-[10px] tracking-widest text-white/50 uppercase font-bold">Network Online</span>
      </div>
    </nav>
  );
};

export default Navbar;
