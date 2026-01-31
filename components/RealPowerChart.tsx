
import React from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { MonthData } from '../types';
import { formatCurrency } from '../utils/calculations';

interface ChartProps {
  data: MonthData[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-4 shadow-xl border border-slate-100 rounded-lg text-xs">
        <p className="font-bold mb-2 text-slate-800 border-b pb-1">{label} (Poder Real)</p>
        <div className="space-y-1">
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex justify-between space-x-4">
              <span style={{ color: entry.color }}>{entry.name}:</span>
              <span className="font-mono font-bold text-slate-700">
                {formatCurrency(entry.value)}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

const RealPowerChart: React.FC<ChartProps> = ({ data }) => {
  return (
    <div className="h-[350px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
          <defs>
            <linearGradient id="colorInv" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorSim" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorSav" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis 
            dataKey="label" 
            tick={{ fontSize: 10, fill: '#64748b' }} 
            interval={Math.ceil(data.length / 8)}
            stroke="#e2e8f0"
          />
          <YAxis 
            tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
            tick={{ fontSize: 10, fill: '#64748b' }}
            stroke="#e2e8f0"
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '15px' }} />
          
          <Area 
            type="monotone" 
            dataKey="investmentReal" 
            name="Poder Real (Compuesto)" 
            stroke="#4f46e5" 
            fillOpacity={1} 
            fill="url(#colorInv)" 
            strokeWidth={2}
          />
          <Area 
            type="monotone" 
            dataKey="simpleInterestReal" 
            name="Poder Real (Simple)" 
            stroke="#10b981" 
            strokeDasharray="5 5"
            fillOpacity={1} 
            fill="url(#colorSim)" 
            strokeWidth={2}
          />
          <Area 
            type="monotone" 
            dataKey="simpleSavingsReal" 
            name="Poder Real (Ahorro)" 
            stroke="#ef4444" 
            fillOpacity={1} 
            fill="url(#colorSav)" 
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RealPowerChart;
