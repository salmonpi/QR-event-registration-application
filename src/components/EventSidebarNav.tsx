'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Camera,
  UserPlus,
  ArrowLeft,
  CalendarDays,
} from "lucide-react";

interface EventSidebarNavProps {
  eventId: string;
  eventName: string;
}

const navLinks = (eventId: string) => [
  {
    href: `/events/${eventId}/dashboard`,
    label: "Registration Dashboard",
    icon: LayoutDashboard,
    id: "nav-event-dashboard",
  },
  {
    href: `/events/${eventId}/check-in`,
    label: "Check-In",
    icon: Camera,
    id: "nav-event-checkin",
  },
  {
    href: `/events/${eventId}/register`,
    label: "Register New",
    icon: UserPlus,
    id: "nav-event-register",
  },
];

export default function EventSidebarNav({ eventId, eventName }: EventSidebarNavProps) {
  const pathname = usePathname();

  return (
    <aside className="w-60 shrink-0 flex flex-col bg-slate-950 border-r border-slate-800/60 min-h-screen sticky top-0 overflow-y-auto">
      {/* Back link */}
      <div className="px-4 pt-6 pb-4 border-b border-slate-800/50">
        <Link
          href="/"
          id="nav-back-portal"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-teal-400 transition-colors group"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
          Back to Home Portal
        </Link>
      </div>

      {/* Event context badge */}
      <div className="px-4 py-4 border-b border-slate-800/50">
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 p-1.5 rounded-lg bg-teal-500/10 border border-teal-500/20 shrink-0">
            <CalendarDays className="h-4 w-4 text-teal-400" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-0.5">
              Active Event
            </p>
            <p className="text-sm font-semibold text-slate-200 leading-snug truncate" title={eventName}>
              {eventName}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 px-3 py-4 space-y-0.5" aria-label="Event navigation">
        {navLinks(eventId).map(({ href, label, icon: Icon, id }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              id={id}
              className={[
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150",
                isActive
                  ? "bg-teal-500/10 text-teal-400 border-l-2 border-teal-400 pl-[10px] shadow-[inset_0_0_12px_rgba(20,184,166,0.05)]"
                  : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 border-l-2 border-transparent pl-[10px]",
              ].join(" ")}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon className={`h-4 w-4 shrink-0 ${isActive ? "text-teal-400" : "text-slate-500"}`} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Bottom accent */}
      <div className="px-4 py-4 border-t border-slate-800/50">
        <div className="text-[10px] text-slate-600 font-medium tracking-wide">
          Event Management Suite
        </div>
      </div>
    </aside>
  );
}
