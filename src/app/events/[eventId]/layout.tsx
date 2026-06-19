import { prisma } from "@/lib/prisma";
import { Calendar, MapPin } from "lucide-react";
import { notFound } from "next/navigation";
import EventSidebarNav from "@/components/EventSidebarNav";

interface LayoutProps {
  children: React.ReactNode;
  params: Promise<{ eventId: string }>;
}

export default async function EventLayout({ children, params }: LayoutProps) {
  const { eventId } = await params;

  // Verify event existence
  const event = await prisma.event.findUnique({
    where: { id: eventId },
  });

  if (!event) {
    notFound();
  }

  return (
    <div className="flex min-h-screen bg-slate-950">
      {/* Left: Event-scoped sidebar */}
      <EventSidebarNav eventId={eventId} eventName={event.name} />

      {/* Right: Scrollable content area */}
      <div className="flex-1 min-w-0 flex flex-col overflow-y-auto">
        <main className="flex-1 px-6 py-8 lg:px-10 space-y-6">
          {/* Event header card */}
          <div className="p-5 rounded-2xl border border-slate-800/60 bg-slate-900/40 backdrop-blur-md flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-500/10 text-teal-400 border border-teal-500/20">
                Active Event Scope
              </div>
              <h1 className="text-2xl font-extrabold text-white tracking-tight sm:text-3xl">
                {event.name}
              </h1>
              {event.description && (
                <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
                  {event.description}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2 text-xs text-slate-400 min-w-[180px] md:text-right md:items-end">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-teal-400 shrink-0" />
                <span className="font-semibold text-slate-200">
                  {new Date(event.date).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-teal-400 shrink-0" />
                <span className="font-semibold text-slate-200 truncate max-w-[160px]">{event.location}</span>
              </div>
            </div>
          </div>

          {/* Sub-page content */}
          {children}
        </main>
      </div>
    </div>
  );
}
