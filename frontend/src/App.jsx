import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Citizen from './pages/Citizen';
import ControlRoom from './pages/ControlRoom';
import Responder from './pages/Responder';
import Navbar from './components/Navbar';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-[#0B0B0B] text-white">
        <Navbar />
        <main className="pt-20 px-4 md:px-8 max-w-[1600px] mx-auto">
          <Routes>
            <Route path="/" element={<Citizen />} />
            <Route path="/citizen" element={<Citizen />} />
            <Route path="/control-room" element={<ControlRoom />} />
            <Route path="/responder" element={<Responder />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
