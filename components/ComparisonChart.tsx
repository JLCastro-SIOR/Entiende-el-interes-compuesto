
import React from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, ComposedChart 
} from 'recharts';
import { MonthData } from '../types';
import { formatCurrency } from '../utils/calculations';

interface ComparisonChartProps {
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

const ComparisonChart: React.FC<ComparisonChartProps> = ({ data }) => {
  return (
    <div className="h-[400px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis 
            dataKey="label" 
            tick={{ fontSize: 10, fill: '#64748b' }} 
            interval={Math.ceil(data.length / 10)}
            stroke="#e2e8f0"
          />
          <YAxis 
            tickFormatter={(value) => `$${(value / 1000000).toFixed(1)}M`}
            tick={{ fontSize: 10, fill: '#64748b' }}
            stroke="#e2e8f0"
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '20px' }} />
          
          <Line 
            type="monotone" 
            dataKey="investmentNominal" 
            name="Inversión (Nominal)" 
            stroke="#4f46e5" 
            strokeWidth={3} 
            dot={false}
            activeDot={{ r: 6 }}
          />
          <Line 
            type="monotone" 
            dataKey="investmentReal" 
            name="Inversión (Poder Real)" 
            stroke="#06b6d4" 
            strokeWidth={2} 
            strokeDasharray="5 5"
            dot={false}
          />
          <Line 
            type="monotone" 
            dataKey="simpleSavingsNominal" 
            name="Ahorro Simple (Nominal)" 
            stroke="#64748b" 
            strokeWidth={2} 
            dot={false} 
          />
          <Line 
            type="monotone" 
            dataKey="simpleSavingsReal" 
            name="Ahorro Simple (Poder Real)" 
            stroke="#ef4444" 
            strokeWidth={2} 
            strokeDasharray="5 5"
            dot={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ComparisonChart;
