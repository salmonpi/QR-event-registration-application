'use client';

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  QrCode, LayoutDashboard, Users, CheckSquare, 
  ShieldCheck, UserPlus, Camera, Menu, X, Database, Calendar 
} from "lucide-react";

interface Event {
  id: string;
  name: string;
  date: Date;
  location: string;
  description: string | null;
}

interface SidebarNavProps {
  events: Event[];
}

export default function SidebarNav({ events }: SidebarNavProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  // Detect active event from path: /events/[eventId]
  const activeEventId = pathname?.match(/^\/events\/([^/]+)/)?.[1];

  const navLinks = activeEventId
    ? [
        { href: `/events/${activeEventId}/dashboard`, label: "Dashboard", icon: LayoutDashboard, id: "nav-event-dashboard" },
        { href: `/events/${activeEventId}/register`, label: "Register Users", icon: UserPlus, id: "nav-event-register" },
        { href: `/events/${activeEventId}/check-in`, label: "Check-In", icon: Camera, id: "nav-event-checkin" },
        { href: "/", label: "Back to Portal", icon: CheckSquare, id: "nav-event-back" },
      ]
    : [
        { href: "/", label: "Home Portal", icon: LayoutDashboard, id: "nav-dashboard" },
        { href: "/registrations", label: "Registrations", icon: Users, id: "nav-registrations" },
        { href: "/checkin", label: "Check-In", icon: CheckSquare, id: "nav-checkin" },
        { href: "/register", label: "Register Form", icon: UserPlus, id: "nav-register" },
        { href: "/admin", label: "Admin Feed", icon: ShieldCheck, id: "nav-admin" },
      ];

  const toggleMenu = () => setIsOpen(!isOpen);
  const closeMenu = () => setIsOpen(false);

  return (
    <>
      {/* Mobile Top Navbar (hidden on desktop) */}
      <header className="md:hidden sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-900/80 backdrop-blur-md px-4 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group" onClick={closeMenu}>
          <div className="p-1.5 bg-teal-500/10 rounded-lg border border-teal-500/20 text-teal-400">
            <QrCode className="h-4 w-4" />
          </div>
          <span className="text-md font-bold text-white tracking-tight">
            QR<span className="text-teal-400">Pass</span>
          </span>
        </Link>

        <button
          onClick={toggleMenu}
          aria-label="Toggle navigation menu"
          className="p-2 text-slate-400 hover:text-white bg-slate-900/50 rounded-lg border border-slate-800 focus:outline-none"
        >
          {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Mobile Navigation Drawer */}
      {isOpen && (
        <div 
          className="md:hidden fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm"
          onClick={closeMenu}
        >
          <div 
            className="w-72 max-w-[80vw] h-full bg-slate-900 border-r border-slate-800 p-6 flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-6 overflow-y-auto max-h-[85vh] pr-1">
              <div className="flex items-center justify-between">
                <Link href="/" className="flex items-center gap-2" onClick={closeMenu}>
                  <div className="p-1.5 bg-teal-500/10 rounded-lg border border-teal-500/20 text-teal-400">
                    <QrCode className="h-4 w-4" />
                  </div>
                  <span className="text-md font-bold text-white tracking-tight">
                    QR<span className="text-teal-400">Pass</span>
                  </span>
                </Link>
                <button
                  onClick={closeMenu}
                  className="p-1 text-slate-400 hover:text-white rounded-md"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Main Links */}
              <nav className="space-y-1">
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  const isActive = pathname === link.href;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      id={link.id}
                      onClick={closeMenu}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                        isActive
                          ? "bg-teal-500/10 text-teal-400 border-l-2 border-teal-400 pl-3"
                          : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
                      }`}
                    >
                      <Icon className={`h-4.5 w-4.5 ${isActive ? "text-teal-400" : "text-slate-500"}`} />
                      {link.label}
                    </Link>
                  );
                })}
              </nav>

              {/* Mobile Active Events section */}
              <div className="pt-4 border-t border-slate-800">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider px-3 mb-2">
                  Active Events
                </h4>
                {events.length === 0 ? (
                  <p className="text-[11px] text-slate-600 px-3 italic">No events created</p>
                ) : (
                  <nav className="space-y-0.5">
                    {events.map((evt) => {
                      const isEventActive = activeEventId === evt.id;
                      return (
                        <Link
                          key={evt.id}
                          href={`/events/${evt.id}/dashboard`}
                          onClick={closeMenu}
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-all duration-150 ${
                            isEventActive
                              ? "bg-teal-500/10 text-teal-400 border-l-2 border-teal-400 pl-2.5"
                              : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
                          }`}
                        >
                          <Calendar className={`h-3.5 w-3.5 ${isEventActive ? "text-teal-400" : "text-slate-600"}`} />
                          <span className="truncate">{evt.name}</span>
                        </Link>
                      );
                    })}
                  </nav>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 px-2 py-3 border-t border-slate-900 text-xs text-emerald-400 font-semibold">
              <Database className="h-4 w-4 text-emerald-400" />
              <span>Database Connected</span>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Navigation Sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 flex-col justify-between border-r border-slate-800 bg-slate-900 h-screen sticky top-0 p-6">
        <div className="space-y-6 flex flex-col h-full overflow-hidden">
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="p-2 bg-teal-500/10 rounded-lg border border-teal-500/20 text-teal-400 group-hover:bg-teal-500/20 transition-all duration-200">
              <QrCode className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold text-white tracking-tight">
              QR<span className="text-teal-400">Pass</span>
            </span>
          </Link>

          {/* Nav List */}
          <nav className="space-y-1 shrink-0">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  id={link.id}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all duration-150 ${
                    isActive
                      ? "bg-teal-500/10 text-teal-400 border-l-2 border-teal-400 pl-2.5 shadow-sm shadow-teal-500/5"
                      : "text-slate-400 hover:bg-slate-800/40 hover:text-slate-200"
                  }`}
                >
                  <Icon className={`h-4 w-4 ${isActive ? "text-teal-400" : "text-slate-500"}`} />
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-slate-800/60 my-2 shrink-0" />

          {/* Desktop Events List section */}
          <div className="flex-1 flex flex-col min-h-0">
            <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-3 mb-2 shrink-0">
              Event Dashboards
            </h4>
            
            {events.length === 0 ? (
              <p className="text-[11px] text-slate-600 px-3 italic shrink-0">No active events</p>
            ) : (
              <div className="flex-1 overflow-y-auto pr-1 space-y-0.5 scrollbar-thin scrollbar-thumb-slate-800">
                {events.map((evt) => {
                  const isEventActive = activeEventId === evt.id;
                  return (
                    <Link
                      key={evt.id}
                      href={`/events/${evt.id}/dashboard`}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all duration-150 ${
                        isEventActive
                          ? "bg-teal-500/10 text-teal-400 border-l-2 border-teal-400 pl-2 shadow-sm"
                          : "text-slate-400 hover:bg-slate-800/40 hover:text-slate-200"
                      }`}
                    >
                      <Calendar className={`h-4 w-4 ${isEventActive ? "text-teal-400" : "text-slate-650"}`} />
                      <span className="truncate">{evt.name}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5 px-3 py-4 border-t border-slate-800 text-xs text-emerald-400 font-bold shrink-0">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span>Database Connected</span>
        </div>
      </aside>
    </>
  );
}
