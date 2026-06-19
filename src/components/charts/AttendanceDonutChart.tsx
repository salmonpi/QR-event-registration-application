'use client';

import React from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

interface DataEntry {
  name: string;
  value: number;
}

interface AttendanceDonutChartProps {
  data: DataEntry[];
}

const COLORS = {
  "Checked-In": "#34d399", // Emerald-400
  "Absent": "#334155",     // Slate-700
};

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const color = data.name === "Checked-In" ? "text-emerald-400" : "text-slate-400";
    return (
      <div className="bg-slate-900/95 border border-slate-800 p-3 rounded-xl shadow-2xl text-xs backdrop-blur-sm">
        <p className="font-bold text-slate-100 mb-1">{data.name}</p>
        <p className="text-slate-400 font-medium">
          Attendees: <span className={`font-mono font-bold ${color}`}>{payload[0].value}</span>
        </p>
      </div>
    );
  }
  return null;
};

export default function AttendanceDonutChart({ data }: AttendanceDonutChartProps) {
  // Ensure we have values to render, fallback to placeholders if empty
  const hasData = data && data.some(entry => entry.value > 0);
  const chartData = hasData ? data : [
    { name: "Checked-In", value: 0 },
    { name: "Absent", value: 0 }
  ];

  return (
    <div className="w-full h-[260px] flex items-center justify-center relative">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={65}
            outerRadius={85}
            paddingAngle={3}
            dataKey="value"
            stroke="transparent"
          >
            {chartData.map((entry, index) => {
              const colorKey = entry.name as keyof typeof COLORS;
              const fill = COLORS[colorKey] || COLORS["Absent"];
              return (
                <Cell 
                  key={`cell-${index}`} 
                  fill={fill} 
                  className="transition-all duration-300 hover:opacity-85 focus:outline-none"
                />
              );
            })}
          </Pie>
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "transparent" }} />
        </PieChart>
      </ResponsiveContainer>

      {/* Center Label Display */}
      <div className="absolute flex flex-col items-center justify-center text-center pointer-events-none select-none">
        <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Roster Ratio</span>
        {hasData ? (
          <span className="text-2xl font-extrabold text-white font-mono mt-0.5">
            {Math.round(
              ((data.find(d => d.name === "Checked-In")?.value || 0) / 
               data.reduce((acc, curr) => acc + curr.value, 0)) * 100
            )}%
          </span>
        ) : (
          <span className="text-sm font-semibold text-slate-500 mt-1">Empty Roster</span>
        )}
      </div>
    </div>
  );
}
