'use client';

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { 
  Calendar, MapPin, Users, ArrowRight, Sparkles, FolderOpen, QrCode, Plus, Trash2, AlertTriangle, X
} from "lucide-react";
import { deleteEvent } from "@/app/actions";

interface Event {
  id: string;
  name: string;
  date: Date;
  location: string;
  description: string | null;
}

interface HomePortalProps {
  events: Event[];
  countsMap: Record<string, number>;
}

export default function HomePortal({ events, countsMap }: HomePortalProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteName, setConfirmDeleteName] = useState<string>("");
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const eventToDelete = confirmDeleteId
    ? events.find((e) => e.id === confirmDeleteId)
    : null;

  function openDeleteModal(e: React.MouseEvent, event: Event) {
    e.preventDefault();
    e.stopPropagation();
    setDeleteError(null);
    setConfirmDeleteId(event.id);
    setConfirmDeleteName(event.name);
  }

  function closeDeleteModal() {
    if (isPending) return;
    setConfirmDeleteId(null);
    setConfirmDeleteName("");
    setDeleteError(null);
  }

  function handleConfirmDelete() {
    if (!confirmDeleteId) return;
    startTransition(async () => {
      const result = await deleteEvent(confirmDeleteId);
      if (result.success) {
        setConfirmDeleteId(null);
        setConfirmDeleteName("");
        setDeleteError(null);
      } else {
        setDeleteError(result.error || "Failed to delete event.");
      }
    });
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground relative">
      {/* Edge-to-Edge Top Navigation Bar */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-900/80 backdrop-blur-md px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="p-2 bg-teal-500/10 rounded-lg border border-teal-500/20 text-teal-400 group-hover:bg-teal-500/20 transition-all duration-200">
            <QrCode className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold text-white tracking-tight">
            QR<span className="text-teal-400">Pass</span>
          </span>
        </Link>

        <Link
          href="/events/new"
          className="inline-flex items-center justify-center gap-2 px-4 py-2 border border-transparent text-xs font-bold rounded-xl text-slate-950 bg-teal-400 hover:bg-teal-350 transition-all duration-200 shadow-md shadow-teal-500/10 hover:shadow-teal-400/20 focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer"
        >
          <Plus className="h-4.5 w-4.5" />
          Add New Event
        </Link>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10 space-y-8">
        {/* Portal Greeting */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-teal-500/10 text-teal-400 border border-teal-500/20">
            <Sparkles className="h-3 w-3 animate-pulse" />
            Multi-Event Desk Portal
          </div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight sm:text-5xl">
            Select Your Event
          </h1>
          <p className="text-sm text-slate-400 max-w-lg mx-auto leading-relaxed">
            Choose an event below to manage check-in lists, track arrival statistics, and scan attendee passes in real time.
          </p>
        </div>

        {events.length === 0 ? (
          /* Empty State */
          <div className="p-12 text-center border border-dashed border-slate-800 rounded-3xl bg-slate-900/10 backdrop-blur-md max-w-md mx-auto space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900/80 border border-slate-800 text-slate-500">
              <FolderOpen className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-md font-bold text-slate-200">No events found</h3>
              <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
                Click the &quot;+ Add New Event&quot; button in the top navigation bar to register your first event.
              </p>
            </div>
          </div>
        ) : (
          /* Events Grid - 3 Columns on Large Screens */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => {
              const attendeeCount = countsMap[event.id] || 0;
              return (
                <div key={event.id} className="relative group">
                  <Link
                    href={`/events/${event.id}/dashboard`}
                    className="group p-6 rounded-2xl border border-slate-900 bg-slate-900/30 hover:bg-slate-900/50 hover:border-teal-500/40 hover:shadow-teal-400/5 transition-all duration-200 flex flex-col justify-between h-[220px] relative overflow-hidden shadow-lg block"
                  >
                    {/* Visual hover background glow */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/5 rounded-full blur-2xl group-hover:bg-teal-500/10 transition-colors pointer-events-none" />

                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-4">
                        <h3 className="text-lg font-bold text-white group-hover:text-teal-400 transition-colors truncate">
                          {event.name}
                        </h3>
                        <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-500/10 text-teal-300 border border-teal-500/20 shrink-0">
                          <Users className="h-3 w-3" />
                          {attendeeCount}
                        </span>
                      </div>
                      {event.description ? (
                        <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                          {event.description}
                        </p>
                      ) : (
                        <p className="text-xs text-slate-650 italic">No description provided.</p>
                      )}
                    </div>

                    <div className="pt-4 border-t border-slate-900/60 flex items-center justify-between">
                      <div className="flex flex-col gap-1 text-[10px] text-slate-500">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                          <span>{new Date(event.date).toLocaleDateString([], { dateStyle: 'medium' })}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                          <span className="truncate max-w-[150px]">{event.location}</span>
                        </div>
                      </div>

                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-400 group-hover:text-teal-450 transition-colors">
                        Dashboard
                        <ArrowRight className="h-3.5 w-3.5 transform group-hover:translate-x-1 transition-transform" />
                      </span>
                    </div>
                  </Link>

                  {/* Delete button — floats over the card */}
                  <button
                    id={`delete-event-${event.id}`}
                    onClick={(e) => openDeleteModal(e, event)}
                    title="Delete event"
                    className="absolute top-3 right-3 z-10 p-1.5 rounded-lg bg-slate-800/80 border border-slate-700/60 text-slate-500 opacity-0 group-hover:opacity-100 hover:!bg-red-500/20 hover:!border-red-500/40 hover:!text-red-400 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Delete Confirmation Modal */}
      {confirmDeleteId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm px-4"
          onClick={closeDeleteModal}
        >
          <div
            className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={closeDeleteModal}
              disabled={isPending}
              className="absolute top-4 right-4 text-slate-500 hover:text-slate-300 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Icon + Title */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/10 border border-red-500/20">
                <AlertTriangle className="h-5 w-5 text-red-400" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">Delete Event</h2>
                <p className="text-xs text-slate-400">This action cannot be undone.</p>
              </div>
            </div>

            {/* Warning text */}
            <div className="rounded-xl bg-red-500/5 border border-red-500/20 px-4 py-3 text-sm text-slate-300 leading-relaxed">
              You are about to permanently delete{" "}
              <span className="font-bold text-white">&ldquo;{confirmDeleteName}&rdquo;</span>{" "}
              and <span className="text-red-400 font-semibold">all its registrations</span>. This cannot be reversed.
            </div>

            {/* Error message */}
            {deleteError && (
              <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                {deleteError}
              </p>
            )}

            {/* Actions */}
            <div className="flex gap-3 justify-end">
              <button
                onClick={closeDeleteModal}
                disabled={isPending}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700 transition-all duration-200 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                id="confirm-delete-event-btn"
                onClick={handleConfirmDelete}
                disabled={isPending}
                className="px-4 py-2 text-xs font-bold rounded-xl bg-red-500 text-white hover:bg-red-600 transition-all duration-200 disabled:opacity-50 flex items-center gap-2 shadow-md shadow-red-500/20"
              >
                {isPending ? (
                  <>
                    <span className="h-3.5 w-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-3.5 w-3.5" />
                    Yes, Delete Event
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
