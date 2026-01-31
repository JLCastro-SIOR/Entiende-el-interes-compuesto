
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
        <p className="font-bold mb-2 text-slate-800 border-b pb-1">{label}</p>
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

const NominalGrowthChart: React.FC<ChartProps> = ({ data }) => {
  return (
    <div className="h-[350px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
          <defs>
            <linearGradient id="colorInvNom" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2}/>
              <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorSimNom" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
              <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorSavNom" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.05}/>
              <stop offset="95%" stopColor="#94a3b8" stopOpacity={0}/>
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
            dataKey="investmentNominal" 
            name="Interés Compuesto (Ganas sobre Ganancia)" 
            stroke="#4f46e5" 
            fillOpacity={1}
            fill="url(#colorInvNom)"
            strokeWidth={3} 
          />
          <Area 
            type="monotone" 
            dataKey="simpleInterestNominal" 
            name="Interés Simple (Solo sobre Capital)" 
            stroke="#10b981" 
            strokeDasharray="5 5"
            fillOpacity={1}
            fill="url(#colorSimNom)"
            strokeWidth={2} 
          />
          <Area 
            type="monotone" 
            dataKey="simpleSavingsNominal" 
            name="Ahorro Simple (Bajo el colchón)" 
            stroke="#94a3b8" 
            fillOpacity={1}
            fill="url(#colorSavNom)"
            strokeWidth={1.5} 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default NominalGrowthChart;
