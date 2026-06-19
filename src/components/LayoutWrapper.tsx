'use client';

import React from "react";
import { usePathname } from "next/navigation";
import SidebarNav from "./SidebarNav";

interface Event {
  id: string;
  name: string;
  date: Date;
  location: string;
  description: string | null;
}

interface LayoutWrapperProps {
  events: Event[];
  children: React.ReactNode;
  footer: React.ReactNode;
}

export default function LayoutWrapper({ events, children, footer }: LayoutWrapperProps) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  // Event sub-pages manage their own sidebar through EventSidebarNav in the event layout.
  const isEventPage = pathname.startsWith("/events/");

  if (isHome || isEventPage) {
    return (
      <div className="flex-1 flex flex-col min-h-screen w-full relative">
        <main className="flex-1">
          {children}
        </main>
        {footer}
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col md:flex-row min-h-screen w-full">
      {/* Left Column: Fixed Navigation Sidebar */}
      <SidebarNav events={events} />

      {/* Center Column Wrapper */}
      <div className="flex-1 flex flex-col overflow-y-auto lg:h-screen">
        <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
        {footer}
      </div>
    </div>
  );
}
