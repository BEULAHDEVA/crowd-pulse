import React, { useState, useRef, useEffect } from 'react';
import { chatWithCoordinator } from '../services/api';
import { Send, User, MessageCircle, MoreVertical } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ChatPanel = () => {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Central Multi-Agent Coordinator Online. Awaiting status scan or tool instruction." }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const { data } = await chatWithCoordinator(input);
      setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: "Error: Subspace node communication failure." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass h-full flex flex-col overflow-hidden relative border-none">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#FF6B00] to-[#FF2E2E] z-10" />
      
      <div className="flex items-center justify-between p-4 px-6 bg-white/5 border-b border-white/5">
         <div className="flex items-center space-x-3 text-[#FF6B00]">
            <MessageCircle size={18} />
             <span className="text-[10px] font-black tracking-[3.5px] uppercase">Agent Hub</span>
         </div>
         <MoreVertical size={16} className="text-white/20" />
      </div>

      <div className="flex-grow overflow-y-auto p-4 space-y-4 no-scrollbar" ref={scrollRef}>
        <AnimatePresence>
          {messages.map((m, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, x: m.role === 'user' ? 10 : -10 }}
              animate={{ opacity: 1, x: 0 }}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[85%] p-4 rounded-2xl relative ${
                m.role === 'user' ? 'bg-[#FF6B00]/10 border border-[#FF6B00]/30 text-white rounded-br-none' : 'bg-white/5 border border-white/10 text-white/80 rounded-bl-none'
              }`}>
                 <div className="text-[12px] leading-relaxed font-medium">{m.content}</div>
                 <div className={`absolute bottom-[-18px] text-[8px] font-black tracking-widest uppercase opacity-20 ${m.role === 'user' ? 'right-0' : 'left-0'}`}>
                    {m.role} node
                 </div>
              </div>
            </motion.div>
          ))}
          {loading && (
            <div className="flex justify-start">
               <div className="bg-white/5 p-4 rounded-2xl rounded-bl-none border border-white/10 flex space-x-1 items-center">
                  <div className="w-1.5 h-1.5 bg-[#FF6B00] rounded-full animate-bounce" />
                  <div className="w-1.5 h-1.5 bg-[#FF6B00] rounded-full animate-bounce delay-100" />
                  <div className="w-1.5 h-1.5 bg-[#FF6B00] rounded-full animate-bounce delay-200" />
               </div>
            </div>
          )}
        </AnimatePresence>
      </div>

      <form onSubmit={handleSend} className="p-4 bg-white/5 border-t border-white/10 relative">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Command protocol..."
          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs font-bold tracking-widest text-white placeholder:text-white/20 focus:outline-none focus:border-[#FF6B00] transition-all"
        />
        <button className="absolute right-7 top-[26px] text-white/20 hover:text-[#FF6B00] transition-colors">
          <Send size={18} />
        </button>
      </form>
    </div>
  );
};

export default ChatPanel;
