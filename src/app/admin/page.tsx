'use client';

import React, { useState, useEffect, useTransition } from "react";
import { toggleCheckIn } from "../actions";
import { Users, CheckCircle, Clock, QrCode, RefreshCw, AlertCircle } from "lucide-react";

interface Registration {
  id: string;
  event_id: string;
  full_name: string;
  registration_number: string;
  phone_number: string;
  email: string;
  qr_hash: string;
  check_in_status: boolean;
  check_in_timestamp: string | null;
  created_at: string;
  updated_at: string;
}

interface Stats {
  total: number;
  checkedIn: number;
  pending: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({ total: 0, checkedIn: 0, pending: 0 });
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isPending, startTransition] = useTransition();

  const fetchData = async (showRefreshIndicator = false) => {
    if (showRefreshIndicator) setIsRefreshing(true);
    try {
      const response = await fetch("/api/registrations");
      if (!response.ok) throw new Error("Failed to fetch live registrations.");
      const data = await response.json();
      setStats(data.stats);
      setRegistrations(data.registrations);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred while loading registrations.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData(); // Initial load

    // Set up 3-second polling interval
    const interval = setInterval(() => {
      fetchData(true);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const handleToggleCheckIn = (id: string, currentStatus: boolean) => {
    startTransition(async () => {
      try {
        await toggleCheckIn(id, currentStatus);
        // Force refresh immediately after toggling
        fetchData();
      } catch (err) {
        console.error("Failed to toggle check-in:", err);
      }
    });
  };

  return (
    <div className="space-y-8">
      {/* Title Header with live indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              Admin Live Feed
            </h1>
            <div className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-full select-none">
              <span className="h-2 w-2 bg-emerald-400 rounded-full animate-ping shrink-0" />
              <span className="h-1.5 w-1.5 bg-emerald-400 rounded-full absolute shrink-0" />
              Live Refreshing
            </div>
          </div>
          <p className="mt-2 text-sm text-slate-400">
            Real-time monitoring panel displaying attendee list and instant check-ins.
          </p>
        </div>

        <button
          onClick={() => fetchData(true)}
          disabled={isRefreshing}
          className="inline-flex items-center justify-center self-start sm:self-center px-4 py-2 border border-slate-800 text-xs font-semibold rounded-lg text-slate-300 bg-slate-900/40 hover:bg-slate-800 transition-all duration-150 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`mr-2 h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
          Force Sync
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-white">Sync Error</p>
            <p className="text-xs mt-0.5 text-red-400">{error}</p>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {/* Total Registered */}
        <div className="p-6 rounded-2xl bg-slate-900/40 backdrop-blur-md border border-slate-800 shadow-lg flex items-center gap-4 relative overflow-hidden">
          <div className="p-3 bg-teal-500/10 rounded-xl text-teal-400 border border-teal-500/20">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-400">Total Registered</p>
            <h3 className="text-2xl font-bold text-white mt-0.5">
              {isLoading ? "..." : stats.total}
            </h3>
          </div>
        </div>

        {/* Checked In */}
        <div className="p-6 rounded-2xl bg-slate-900/40 backdrop-blur-md border border-slate-800 shadow-lg flex items-center gap-4 relative overflow-hidden">
          <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400 border border-emerald-500/20">
            <CheckCircle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-400">Total Checked-In</p>
            <h3 className="text-2xl font-bold text-white mt-0.5">
              {isLoading ? "..." : stats.checkedIn}
            </h3>
          </div>
        </div>

        {/* Pending Arrivals */}
        <div className="p-6 rounded-2xl bg-slate-900/40 backdrop-blur-md border border-slate-800 shadow-lg flex items-center gap-4 relative overflow-hidden">
          <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400 border border-amber-500/20">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-400">Pending Arrivals</p>
            <h3 className="text-2xl font-bold text-white mt-0.5">
              {isLoading ? "..." : stats.pending}
            </h3>
          </div>
        </div>
      </div>

      {/* Attendees Table */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/20 backdrop-blur-md overflow-hidden shadow-xl">
        <div className="px-6 py-5 border-b border-slate-800/80 flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Live Attendee Feed</h2>
          <span className="text-xs text-slate-500 font-medium">
            {isLoading ? "Syncing..." : `Active: ${registrations.length} registrants`}
          </span>
        </div>

        {isLoading ? (
          <div className="py-20 text-center flex flex-col items-center justify-center">
            <RefreshCw className="h-8 w-8 text-teal-400 animate-spin mb-3" />
            <p className="text-sm text-slate-400">Loading registrations feed...</p>
          </div>
        ) : registrations.length === 0 ? (
          <div className="py-16 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-800/50 text-slate-400 mb-4">
              <QrCode className="h-6 w-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-200">No attendees found</h3>
            <p className="mt-1 text-xs text-slate-450">Attendees will automatically appear here as they register.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-800/60 bg-slate-900/50 text-slate-400 font-semibold">
                  <th className="px-6 py-4">Attendee</th>
                  <th className="px-6 py-4">Reg Code</th>
                  <th className="px-6 py-4">QR Token</th>
                  <th className="px-6 py-4">Current Status</th>
                  <th className="px-6 py-4 text-right">Quick Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {registrations.map((reg) => (
                  <tr
                    key={reg.id}
                    className="even:bg-slate-900/60 odd:bg-slate-800/40 hover:bg-slate-800/80 transition-colors duration-150"
                  >
                    <td className="px-6 py-4">
                      <div className="font-semibold text-white">
                        {reg.full_name}
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5 flex flex-col sm:flex-row sm:gap-2">
                        <span>{reg.email}</span>
                        <span className="hidden sm:inline text-slate-700">•</span>
                        <span>{reg.phone_number}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-300">
                      {reg.registration_number}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 font-mono text-xs text-slate-400">
                        <QrCode className="h-3.5 w-3.5 text-teal-400" />
                        <span className="truncate max-w-[120px]">{reg.qr_hash}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {reg.check_in_status ? (
                        <div className="flex flex-col">
                          <span className="inline-flex items-center w-fit px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            Checked In
                          </span>
                          {reg.check_in_timestamp && (
                            <span className="text-[10px] text-slate-500 mt-1">
                              {new Date(reg.check_in_timestamp).toLocaleTimeString()}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-900 text-slate-400 border border-slate-800">
                          Absent
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleToggleCheckIn(reg.id, reg.check_in_status)}
                        disabled={isPending}
                        className={`inline-flex items-center justify-center px-3 py-1.5 text-xs font-bold rounded-md border transition-all duration-150 cursor-pointer ${reg.check_in_status
                          ? "bg-slate-850 hover:bg-slate-800 text-slate-300 border-slate-800"
                          : "bg-teal-400 hover:bg-teal-350 text-slate-950 border-transparent shadow-sm shadow-teal-500/10 hover:shadow-teal-400/20"
                          }`}
                      >
                        {reg.check_in_status ? "Checkout" : "Check In"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

