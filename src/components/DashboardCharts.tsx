'use client';

import React, { useState, useEffect } from "react";
import AttendanceDonutChart from "./charts/AttendanceDonutChart";
import CheckInTimelineChart from "./charts/CheckInTimelineChart";
import { RefreshCw, AlertCircle } from "lucide-react";

interface AnalyticsData {
  distribution: { name: string; value: number }[];
  timeline: { hour: string; count: number }[];
}

interface DashboardChartsProps {
  eventId: string;
}

export default function DashboardCharts({ eventId }: DashboardChartsProps) {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setIsLoading(true);
        const response = await fetch(`/api/events/${eventId}/analytics`);
        if (!response.ok) {
          throw new Error("Failed to fetch event analytics data.");
        }
        const json = await response.json();
        setData(json);
        setError(null);
      } catch (err: any) {
        console.error(err);
        setError(err.message || "An error occurred while loading charts.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalytics();
  }, [eventId]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Timeline Skeleton (2/3 width) */}
        <div className="lg:col-span-2 p-6 rounded-2xl border border-slate-800 bg-slate-900/10 backdrop-blur-md h-[320px] flex flex-col justify-between animate-pulse">
          <div className="space-y-2">
            <div className="h-4 w-1/4 bg-slate-800 rounded" />
            <div className="h-3 w-1/3 bg-slate-800/60 rounded" />
          </div>
          <div className="flex-1 w-full bg-slate-950/20 border border-slate-800/40 rounded-xl flex items-center justify-center mt-4">
            <RefreshCw className="h-6 w-6 text-slate-700 animate-spin" />
          </div>
        </div>
        
        {/* Donut Skeleton (1/3 width) */}
        <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/10 backdrop-blur-md h-[320px] flex flex-col justify-between animate-pulse">
          <div className="space-y-2">
            <div className="h-4 w-1/3 bg-slate-800 rounded" />
            <div className="h-3 w-1/2 bg-slate-800/60 rounded" />
          </div>
          <div className="flex-1 w-full bg-slate-950/20 rounded-xl flex items-center justify-center mt-4">
            <div className="w-28 h-28 rounded-full border-8 border-slate-800 border-t-slate-700 animate-spin" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 flex items-start gap-3">
        <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-white">Failed to load analytics</p>
          <p className="text-xs mt-0.5 text-red-400">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* CheckInTimelineChart (2/3 width) */}
      <div className="lg:col-span-2 p-6 rounded-2xl border border-slate-800 bg-slate-900/20 backdrop-blur-md shadow-xl flex flex-col justify-between">
        <div className="mb-4">
          <h3 className="text-md font-bold text-white tracking-tight">Hourly Arrival Spike</h3>
          <p className="text-xs text-slate-500">Real-time hourly breakdown of checked-in attendees.</p>
        </div>
        <div className="flex-1">
          <CheckInTimelineChart data={data?.timeline || []} />
        </div>
      </div>

      {/* AttendanceDonutChart (1/3 width) */}
      <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/20 backdrop-blur-md shadow-xl flex flex-col justify-between">
        <div className="mb-4">
          <h3 className="text-md font-bold text-white tracking-tight">Attendance Roster</h3>
          <p className="text-xs text-slate-500">Ratio of checked-in vs. absent registrants.</p>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <AttendanceDonutChart data={data?.distribution || []} />
        </div>
      </div>
    </div>
  );
}
