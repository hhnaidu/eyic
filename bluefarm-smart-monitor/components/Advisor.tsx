
import React, { useState, useRef, useEffect } from 'react';
import { chatWithAI } from '../services/gemini';
import { AISpeed } from '../types';

const Advisor: React.FC = () => {
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; text: string; speed?: AISpeed }[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeSpeed, setActiveSpeed] = useState<AISpeed>(AISpeed.FAST);
  const endRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => endRef.current?.scrollIntoView({ behavior: 'smooth' });
  useEffect(scrollToBottom, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const response = await chatWithAI(userMsg, activeSpeed);
      setMessages(prev => [...prev, { role: 'ai', text: response, speed: activeSpeed }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', text: "Error connecting to AI. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="p-4 border-b border-slate-50 bg-slate-50/50 flex items-center justify-between">
        <h2 className="font-semibold text-slate-700 flex items-center gap-2">
          <i className="fas fa-robot text-teal-500"></i> BlueFarm Advisor
        </h2>
        <div className="flex bg-white p-1 rounded-xl border border-slate-200 gap-1 shadow-sm">
          {[
            { id: AISpeed.FAST, icon: 'bolt', label: 'Fast' },
            { id: AISpeed.PRO, icon: 'brain', label: 'Pro' },
            { id: AISpeed.THINK, icon: 'microchip', label: 'Think' }
          ].map(s => (
            <button
              key={s.id}
              onClick={() => setActiveSpeed(s.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeSpeed === s.id ? 'bg-teal-500 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              <i className={`fas fa-${s.icon}`}></i>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-50 space-y-2">
            <i className="fas fa-comments text-4xl"></i>
            <p className="text-sm">Ask me about fish health, feeding, or equipment.</p>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${
              m.role === 'user' 
                ? 'bg-teal-500 text-white shadow-lg rounded-tr-none' 
                : 'bg-slate-100 text-slate-800 rounded-tl-none border border-slate-200'
            }`}>
              <div className="whitespace-pre-wrap">{m.text}</div>
              {m.speed && (
                <div className="mt-2 text-[10px] opacity-70 flex items-center gap-1">
                  <i className={`fas fa-${m.speed === AISpeed.FAST ? 'bolt' : m.speed === AISpeed.PRO ? 'brain' : 'microchip'}`}></i>
                  Powered by Gemini {m.speed.toUpperCase()}
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-100 p-3 rounded-2xl rounded-tl-none flex gap-2">
              <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce delay-75"></div>
              <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce delay-150"></div>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="p-4 border-t border-slate-100">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            placeholder="Type your question..."
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm text-slate-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
          />
          <button
            onClick={handleSend}
            disabled={loading}
            className="bg-teal-500 text-white w-10 h-10 rounded-xl flex items-center justify-center hover:bg-teal-600 transition-colors shadow-lg shadow-teal-500/20 disabled:opacity-50"
          >
            <i className="fas fa-paper-plane"></i>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Advisor;
