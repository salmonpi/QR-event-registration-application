import Link from 'next/link';
import { FileQuestion, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 p-8 rounded-2xl bg-slate-900/60 backdrop-blur-xl border border-slate-800 shadow-2xl text-center">
        <div className="flex flex-col items-center">
          <div className="p-4 bg-teal-500/10 rounded-full border border-teal-500/20 text-teal-400 mb-4">
            <FileQuestion className="h-12 w-12" />
          </div>
          <span className="text-sm font-semibold text-teal-400 uppercase tracking-widest">
            404 Error
          </span>
          <h2 className="mt-1 text-3xl font-extrabold text-white tracking-tight">
            Page Not Found
          </h2>
          <p className="mt-3 text-sm text-slate-400 max-w-xs mx-auto">
            The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6">
          <Link
            href="/"
            className="inline-flex items-center justify-center px-5 py-2.5 border border-transparent text-sm font-semibold rounded-lg text-slate-950 bg-teal-400 hover:bg-teal-350 transition-all duration-200 shadow-lg shadow-teal-500/10 hover:shadow-teal-400/20 focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <Home className="mr-2 h-4 w-4" />
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
