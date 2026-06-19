import { prisma } from "@/lib/prisma";
import RegistrationsTable from "@/components/RegistrationsTable";

export default async function RegistrationsPage() {
  const registrations = await prisma.registration.findMany({
    orderBy: { full_name: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Attendee List</h1>
        <p className="text-sm text-slate-400">All registered attendees for the event.</p>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/20 backdrop-blur-md overflow-hidden">
        <RegistrationsTable initialRegistrations={registrations} />
      </div>
    </div>
  );
}
