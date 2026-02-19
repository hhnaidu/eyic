
import React from 'react';
import { SensorData } from '../types';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';

interface SensorCardProps {
  data: SensorData;
}

const SensorCard: React.FC<SensorCardProps> = ({ data }) => {
  const statusColors = {
    Good: 'text-emerald-600 bg-emerald-50',
    Attention: 'text-amber-600 bg-amber-50',
    Critical: 'text-rose-600 bg-rose-50'
  };

  const chartColor = {
    emerald: '#10b981',
    teal: '#14b8a6',
    cyan: '#06b6d4',
    blue: '#3b82f6',
    indigo: '#6366f1',
    sky: '#0ea5e9'
  }[data.color] || '#14b8a6';

  const chartData = data.trend.map((val, i) => ({ val, i }));

  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow group">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-slate-500 font-medium text-sm">{data.label}</h3>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-3xl font-bold text-slate-800">{data.value}</span>
            <span className="text-slate-400 font-medium text-sm">{data.unit}</span>
          </div>
        </div>
        <div className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[data.status]}`}>
          {data.status}
        </div>
      </div>

      <div className="h-16 w-full -mx-2 mb-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id={`color-${data.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={chartColor} stopOpacity={0.2}/>
                <stop offset="95%" stopColor={chartColor} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <Area 
              type="monotone" 
              dataKey="val" 
              stroke={chartColor} 
              fillOpacity={1} 
              fill={`url(#color-${data.id})`} 
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="pt-4 border-t border-slate-50">
        <p className="text-xs text-slate-500 leading-relaxed italic">
          "{data.explanation}"
        </p>
      </div>
    </div>
  );
};

export default SensorCard;
