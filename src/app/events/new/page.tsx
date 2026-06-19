'use client';

import React from "react";
import { useRouter } from "next/navigation";
import CreateEventForm from "@/components/CreateEventForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NewEventPage() {
  const router = useRouter();

  return (
    <div className="max-w-xl mx-auto space-y-6 py-2 relative">
      {/* Back to Portal Link */}
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-450 hover:text-teal-400 transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Portal
      </Link>

      {/* Form Container */}
      <div className="p-8 rounded-3xl border border-slate-900 bg-slate-900/30 backdrop-blur-md shadow-2xl relative overflow-hidden">
        {/* Visual background glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/5 rounded-full blur-2xl pointer-events-none" />

        <CreateEventForm
          events={[]}
          hideEventList={true}
          onSuccess={() => router.push("/")}
        />
      </div>
    </div>
  );
}
