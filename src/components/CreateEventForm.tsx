'use client';

import React, { useActionState, useEffect, useRef } from "react";
import { createEvent, EventFormState } from "../app/actions";
import { Calendar, MapPin, Plus, Loader2, AlertCircle, CheckCircle2, FileText } from "lucide-react";

interface Event {
  id: string;
  name: string;
  date: Date;
  location: string;
  description: string | null;
}

interface CreateEventFormProps {
  events: Event[];
  hideEventList?: boolean;
  onSuccess?: () => void;
}

export default function CreateEventForm({ events, hideEventList = false, onSuccess }: CreateEventFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, isPending] = useActionState<EventFormState, FormData>(createEvent, {
    success: null,
    error: null,
    message: null,
  });

  // Clear the form fields when event is successfully created
  useEffect(() => {
    if (state?.success) {
      formRef.current?.reset();
      if (onSuccess) {
        const timer = setTimeout(() => {
          onSuccess();
        }, 1500);
        return () => clearTimeout(timer);
      }
    }
  }, [state?.success, onSuccess]);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-md font-bold text-white tracking-tight flex items-center gap-2">
          <span className="p-1 bg-teal-500/10 rounded border border-teal-500/20 text-teal-400">
            <Plus className="h-4 w-4" />
          </span>
          Create New Event
        </h3>
        <p className="mt-1 text-xs text-slate-400">
          Add a new event to the system. Registrations will map to this event.
        </p>
      </div>

      {/* Form Card */}
      <form ref={formRef} action={formAction} className="space-y-4">
        {/* Status Messaging */}
        {state?.error && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 flex items-start gap-2 text-xs">
            <AlertCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-white">Failed to create event</p>
              <p className="mt-0.5 text-red-455">{state.error}</p>
            </div>
          </div>
        )}

        {state?.success && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400 flex items-start gap-2 text-xs">
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-white">Success</p>
              <p className="mt-0.5 text-emerald-400">{state.message}</p>
            </div>
          </div>
        )}

        {/* Event Name */}
        <div className="space-y-1.5">
          <label htmlFor="name" className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Event Name
          </label>
          <input
            type="text"
            name="name"
            id="name"
            required
            disabled={isPending}
            placeholder="e.g. Annual Summit 2026"
            className="block w-full rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 disabled:opacity-50"
          />
        </div>

        {/* Event Date */}
        <div className="space-y-1.5">
          <label htmlFor="date" className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Date & Time
          </label>
          <input
            type="datetime-local"
            name="date"
            id="date"
            required
            disabled={isPending}
            className="block w-full rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 disabled:opacity-50"
          />
        </div>

        {/* Location */}
        <div className="space-y-1.5">
          <label htmlFor="location" className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Location
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-500">
              <MapPin className="h-3.5 w-3.5" />
            </div>
            <input
              type="text"
              name="location"
              id="location"
              required
              disabled={isPending}
              placeholder="e.g. Hall A, Convention Center"
              className="block w-full rounded-lg border border-slate-800 bg-slate-950/80 pl-8 pr-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 disabled:opacity-50"
            />
          </div>
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <label htmlFor="description" className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Description <span className="text-slate-600 font-normal">(Optional)</span>
          </label>
          <textarea
            name="description"
            id="description"
            rows={2}
            disabled={isPending}
            placeholder="Brief event details..."
            className="block w-full rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 disabled:opacity-50 resize-none"
          />
        </div>

        {/* Submit button */}
        <button
          type="submit"
          disabled={isPending}
          className="w-full inline-flex items-center justify-center px-4 py-2 border border-transparent text-xs font-semibold rounded-lg text-slate-950 bg-teal-400 hover:bg-teal-350 transition-all duration-200 shadow-md shadow-teal-500/10 hover:shadow-teal-400/20 focus:outline-none focus:ring-2 focus:ring-teal-500 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isPending ? (
            <>
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              Creating Event...
            </>
          ) : (
            <>
              Create Event
            </>
          )}
        </button>
      </form>

      {/* Active Events List */}
      {!hideEventList && (
        <div className="pt-4 border-t border-slate-800/80">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
            Events List ({events.length})
          </h4>

          {events.length === 0 ? (
            <div className="py-8 text-center border border-dashed border-slate-900 rounded-xl">
              <Calendar className="mx-auto h-5 w-5 text-slate-600 mb-2" />
              <p className="text-[11px] text-slate-500 font-medium">No events created yet.</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-800">
              {events.map((evt) => (
                <div
                  key={evt.id}
                  className="p-3 rounded-lg border border-slate-900/60 bg-slate-900/30 hover:border-slate-800 hover:bg-slate-900/50 transition-all duration-150 space-y-1.5"
                >
                  <div className="font-semibold text-white text-xs tracking-tight truncate">
                    {evt.name}
                  </div>
                  
                  {evt.description && (
                    <p className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed">
                      {evt.description}
                    </p>
                  )}

                  <div className="flex flex-col gap-1 text-[10px] text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3 w-3 text-teal-400 shrink-0" />
                      <span>{new Date(evt.date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3 w-3 text-teal-400 shrink-0" />
                      <span className="truncate">{evt.location}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
