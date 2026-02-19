
import React from 'react';
import Advisor from '../components/Advisor';

const AdvisorPage: React.FC = () => {
  return (
    <div className="h-[calc(100vh-12rem)] max-w-5xl mx-auto flex flex-col animate-fadeIn">
      <div className="mb-6">
        <p className="text-teal-600 font-bold text-xs uppercase tracking-widest mb-1">Knowledge Hub</p>
        <h2 className="text-3xl font-extrabold text-slate-800 mb-2">Smart Farm Advisor</h2>
        <p className="text-slate-500">Instant expert advice for every stage of your aquaculture journey.</p>
      </div>
      <div className="flex-1 min-h-0">
        <Advisor />
      </div>
    </div>
  );
};

export default AdvisorPage;
