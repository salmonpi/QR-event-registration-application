import { checkInByCode } from "../actions";
import { CheckSquare, AlertCircle, CheckCircle2 } from "lucide-react";

export default async function CheckinPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  const resolvedParams = await searchParams;
  const success = resolvedParams.success;
  const error = resolvedParams.error;

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Check-In Terminal</h1>
        <p className="text-sm text-slate-400">Validate registrations and mark attendees as checked-in.</p>
      </div>

      <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/20 backdrop-blur-md space-y-6 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-teal-500/10 rounded-lg text-teal-400 border border-teal-500/20">
            <CheckSquare className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-bold text-white">Manual Pass Check-In</h2>
        </div>

        {success && (
          <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-white">Success</p>
              <p className="text-xs mt-0.5 text-emerald-400">{decodeURIComponent(success)}</p>
            </div>
          </div>
        )}

        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-white">Verification Failed</p>
              <p className="text-xs mt-0.5 text-red-400">{decodeURIComponent(error)}</p>
            </div>
          </div>
        )}

        <form action={checkInByCode} className="space-y-4">
          <div>
            <label htmlFor="code" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Registration Code or QR Hash
            </label>
            <input
              type="text"
              name="code"
              id="code"
              required
              placeholder="e.g. REG-123456 or qr_hash"
              className="block w-full rounded-lg border border-slate-800 bg-slate-950/80 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center px-4 py-3 border border-transparent text-sm font-semibold rounded-lg text-slate-950 bg-teal-400 hover:bg-teal-350 transition-all duration-200 shadow-lg shadow-teal-500/10 hover:shadow-teal-400/20 focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer"
          >
            Submit Check-In
          </button>
        </form>
      </div>
    </div>
  );
}
