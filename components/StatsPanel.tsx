import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { EarthStats } from '../types';
import { AlertTriangle, Droplets, TreePine } from 'lucide-react';

interface StatsPanelProps {
  stats: EarthStats;
  historicalData: EarthStats[]; // Passed down to draw the chart line
}

export const StatsPanel: React.FC<StatsPanelProps> = ({ stats, historicalData }) => {
  return (
    <div className="flex flex-col gap-4 max-w-sm w-full">
      {/* Main Chart Card */}
      <div className="glass-panel p-6 rounded-2xl animate-float">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-2 text-gray-400 text-sm uppercase tracking-wider">
             <Droplets size={16} className="text-accent-blue" />
             <span>Ocean Health Index</span>
          </div>
          <div className="text-right">
             <span className="text-2xl font-bold text-white">{stats.oceanHealth}</span>
             <span className="text-xs text-gray-500 block">/ 100</span>
          </div>
        </div>

        <div className="h-32 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={historicalData}>
              <defs>
                <linearGradient id="colorHealth" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00A3FF" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#00A3FF" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="year" hide />
              <YAxis hide domain={[0, 100]} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#111', border: 'none', borderRadius: '8px', fontSize: '12px' }}
                itemStyle={{ color: '#fff' }}
              />
              <Area 
                type="monotone" 
                dataKey="oceanHealth" 
                stroke="#00A3FF" 
                fillOpacity={1} 
                fill="url(#colorHealth)" 
                animationDuration={1000}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="glass-panel p-4 rounded-2xl flex flex-col justify-between">
           <div className="flex items-center gap-2 text-gray-400 text-xs uppercase mb-2">
              <TreePine size={14} className="text-green-500" />
              Forest Loss
           </div>
           <div>
              <div className="text-xl font-bold text-white">{Math.abs(stats.forestCover)}M</div>
              <div className="text-[10px] text-gray-500">Hectares since 1990</div>
           </div>
        </div>

        <div className="glass-panel p-4 rounded-2xl flex flex-col justify-between group relative overflow-hidden">
           {/* Simple Danger Indicator Background */}
           <div 
             className="absolute inset-0 bg-red-900/20 transition-opacity duration-500"
             style={{ opacity: stats.tempAnomaly > 1.5 ? 1 : 0 }}
           />
           
           <div className="flex items-center gap-2 text-gray-400 text-xs uppercase mb-2 relative z-10">
              <AlertTriangle size={14} className="text-accent-orange" />
              Temp Rise
           </div>
           <div className="relative z-10">
              <div className="text-xl font-bold text-white flex items-baseline gap-1">
                +{stats.tempAnomaly}°C
              </div>
              <div className="text-[10px] text-gray-500">Global anomaly</div>
           </div>
        </div>
      </div>
    </div>
  );
};