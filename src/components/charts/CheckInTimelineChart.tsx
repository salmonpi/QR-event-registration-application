'use client';

import React from "react";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer 
} from "recharts";

interface TimelineEntry {
  hour: string;
  count: number;
}

interface CheckInTimelineChartProps {
  data: TimelineEntry[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900/95 border border-slate-800 p-3 rounded-xl shadow-2xl text-xs backdrop-blur-sm">
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Time Block</p>
        <p className="font-bold text-white mb-2">{label}</p>
        <p className="text-slate-450 font-medium text-[11px] flex items-center gap-1.5">
          Arrivals: 
          <span className="font-mono font-extrabold text-emerald-400 text-sm">
            {payload[0].value}
          </span>
        </p>
      </div>
    );
  }
  return null;
};

export default function CheckInTimelineChart({ data }: CheckInTimelineChartProps) {
  const hasData = data && data.length > 0;

  return (
    <div className="w-full h-[260px]">
      {hasData ? (
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorCheckins" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#34d399" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#34d399" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid 
              stroke="#1e293b" // Slate-800
              strokeDasharray="3 3" 
              vertical={false} 
            />
            <XAxis 
              dataKey="hour" 
              stroke="#64748b" // Slate-500
              fontSize={10}
              tickLine={false}
              axisLine={false}
              dy={10}
            />
            <YAxis 
              stroke="#64748b" // Slate-500
              fontSize={10}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area 
              type="monotone" 
              dataKey="count" 
              stroke="#34d399" // Emerald-400
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#colorCheckins)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center border border-dashed border-slate-800 rounded-xl bg-slate-950/20 text-center p-6">
          <p className="text-sm font-bold text-slate-400">No arrivals recorded yet</p>
          <p className="text-xs text-slate-600 mt-1 max-w-[200px]">Check-in data will render chronologically once passes are scanned.</p>
        </div>
      )}
    </div>
  );
}
