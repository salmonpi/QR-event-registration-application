'use client';

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Users, Trash2, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";

interface Registration {
  id: string;
  event_id: string;
  full_name: string;
  registration_number: string;
  phone_number: string;
  email: string;
  check_in_status: boolean;
}

interface RegistrationsTableProps {
  initialRegistrations: Registration[];
}

export default function RegistrationsTable({ initialRegistrations }: { initialRegistrations: Registration[] }) {
  const router = useRouter();
  const [registrations, setRegistrations] = useState<Registration[]>(initialRegistrations);
  const [selectedAttendee, setSelectedAttendee] = useState<Registration | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const handleDeleteClick = (attendee: Registration) => {
    setSelectedAttendee(attendee);
    setError(null);
  };

  const handleConfirmDelete = async () => {
    if (!selectedAttendee) return;
    const attendeeName = selectedAttendee.full_name;
    setIsDeleting(true);
    setError(null);

    try {
      const response = await fetch(`/api/events/${selectedAttendee.event_id}/attendees/${selectedAttendee.id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to delete attendee.");
      }

      // Update local state instantly
      setRegistrations((prev) => prev.filter((r) => r.id !== selectedAttendee.id));
      setSelectedAttendee(null);
      
      // Trigger a brief success toast
      setToast(`${attendeeName} was successfully removed.`);
      setTimeout(() => {
        setToast(null);
      }, 3000);

      // Refresh server-side data/routing context
      router.refresh();
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred during deletion.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancel = () => {
    if (isDeleting) return;
    setSelectedAttendee(null);
    setError(null);
  };

  if (registrations.length === 0) {
    return (
      <div className="py-16 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-800/50 text-slate-400 mb-4">
          <Users className="h-6 w-6" />
        </div>
        <h3 className="text-sm font-bold text-slate-200">No attendees yet</h3>
        <p className="mt-1 text-xs text-slate-400">Add attendees from the dashboard homepage.</p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-800/60 bg-slate-900/50 text-slate-400 font-semibold">
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4">Email</th>
              <th className="px-6 py-4">Phone</th>
              <th className="px-6 py-4">Reg Code</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {registrations.map((reg) => (
              <tr key={reg.id} className="even:bg-slate-900/60 odd:bg-slate-800/40 hover:bg-slate-800/60 transition-colors">
                <td className="px-6 py-4 font-semibold text-white">{reg.full_name}</td>
                <td className="px-6 py-4 text-slate-300">{reg.email}</td>
                <td className="px-6 py-4 text-slate-300">{reg.phone_number}</td>
                <td className="px-6 py-4 font-mono text-xs text-slate-400">{reg.registration_number}</td>
                <td className="px-6 py-4">
                  {reg.check_in_status ? (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      Checked In
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-900 text-slate-400 border border-slate-800">
                      Absent
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 text-right">
                  <button
                    onClick={() => handleDeleteClick(reg)}
                    aria-label={`Delete ${reg.full_name}`}
                    className="p-1.5 rounded-lg border border-transparent text-slate-400 hover:text-red-500 hover:bg-red-500/10 hover:border-red-500/20 transition-all duration-150 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Confirmation Modal */}
      {selectedAttendee && (
        <div 
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-all duration-200"
          onClick={handleCancel}
        >
          <div 
            className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-md w-full shadow-2xl relative space-y-5 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex gap-4">
              <div className="p-3 bg-red-500/10 rounded-xl text-red-400 border border-red-500/20 h-fit shrink-0">
                <AlertCircle className="h-6 w-6" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-white tracking-tight">Remove Attendee</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Are you sure you want to remove <span className="text-white font-semibold">{selectedAttendee.full_name}</span>? This action cannot be undone.
                </p>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-xs flex gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleCancel}
                className="px-4 py-2.5 text-xs font-semibold rounded-lg bg-slate-850 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:border-slate-700 transition-colors disabled:opacity-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="px-4 py-2.5 text-xs font-bold rounded-lg bg-red-500/15 hover:bg-red-650 text-red-400 hover:text-white border border-red-500/30 hover:border-transparent transition-all duration-150 flex items-center gap-1.5 cursor-pointer"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Removing...
                  </>
                ) : (
                  "Confirm Delete"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Success Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-xl bg-slate-900 border border-teal-500/30 text-teal-400 shadow-2xl flex items-center gap-3 animate-slide-in select-none">
          <div className="p-1 bg-teal-500/10 rounded-md border border-teal-500/25">
            <CheckCircle2 className="h-4 w-4 text-teal-400" />
          </div>
          <span className="text-xs font-semibold text-slate-200">{toast}</span>
        </div>
      )}
    </>
  );
}
