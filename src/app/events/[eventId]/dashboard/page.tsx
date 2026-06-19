import { prisma } from "@/lib/prisma";
import { toggleCheckIn } from "../../../actions";
import { Users, CheckCircle, Clock, QrCode } from "lucide-react";
import { notFound } from "next/navigation";
import DashboardCharts from "@/components/DashboardCharts";

interface PageProps {
  params: Promise<{ eventId: string }>;
}

export default async function EventDashboardPage({ params }: PageProps) {
  const { eventId } = await params;

  // Verify event existence
  const event = await prisma.event.findUnique({
    where: { id: eventId },
  });

  if (!event) {
    notFound();
  }

  // Fetch registrations filtered by eventId
  const registrations = await prisma.registration.findMany({
    where: { event_id: eventId },
    orderBy: { created_at: "desc" },
  });

  const total = registrations.length;
  const checkedIn = registrations.filter((r) => r.check_in_status).length;
  const pending = total - checkedIn;

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {/* Total Registered */}
        <div className="p-6 rounded-2xl bg-slate-900/40 backdrop-blur-md border border-slate-800 shadow-lg flex items-center gap-4">
          <div className="p-3 bg-teal-500/10 rounded-xl text-teal-400 border border-teal-500/20">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-400">Total Registered</p>
            <h3 className="text-2xl font-bold text-white mt-0.5">{total}</h3>
          </div>
        </div>

        {/* Checked In */}
        <div className="p-6 rounded-2xl bg-slate-900/40 backdrop-blur-md border border-slate-800 shadow-lg flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400 border border-emerald-500/20">
            <CheckCircle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-400">Checked In</p>
            <h3 className="text-2xl font-bold text-white mt-0.5">{checkedIn}</h3>
          </div>
        </div>

        {/* Pending Check-In */}
        <div className="p-6 rounded-2xl bg-slate-900/40 backdrop-blur-md border border-slate-800 shadow-lg flex items-center gap-4">
          <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400 border border-amber-500/20">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-400">Pending</p>
            <h3 className="text-2xl font-bold text-white mt-0.5">{pending}</h3>
          </div>
        </div>
      </div>

      {/* Analytics Charts (2/3 width timeline + 1/3 width donut) */}
      <DashboardCharts eventId={eventId} />

      {/* Roster Table Card */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/20 backdrop-blur-md overflow-hidden shadow-xl">
        <div className="px-6 py-5 border-b border-slate-800/80 flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Event Registrations</h2>
          <span className="text-xs text-slate-400 font-medium">
            Showing {registrations.length} total entries
          </span>
        </div>

        {registrations.length === 0 ? (
          <div className="py-16 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-800/50 text-slate-400 mb-4">
              <QrCode className="h-6 w-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-200">No registrations found</h3>
            <p className="mt-1 text-xs text-slate-400 max-w-xs mx-auto">
              No attendees have registered for this event yet. Use the sidebar to register new attendees.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-800/60 bg-slate-900/50 text-slate-400 font-semibold">
                  <th className="px-6 py-4">Attendee</th>
                  <th className="px-6 py-4">Reg Code</th>
                  <th className="px-6 py-4">QR Hash</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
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
                      <form action={toggleCheckIn.bind(null, reg.id, reg.check_in_status)}>
                        <button
                          type="submit"
                          className={`inline-flex items-center justify-center px-3 py-1.5 text-xs font-bold rounded-md border transition-all duration-150 cursor-pointer ${
                            reg.check_in_status
                              ? "bg-slate-850 hover:bg-slate-800 text-slate-300 border-slate-800"
                              : "bg-teal-400 hover:bg-teal-350 text-slate-950 border-transparent shadow-sm shadow-teal-500/10 hover:shadow-teal-400/20"
                          }`}
                        >
                          {reg.check_in_status ? "Reset" : "Check In"}
                        </button>
                      </form>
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
