'use client';

import { useEffect } from 'react';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';
import Link from 'next/link';

export default function Error({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error('Captured App Error:', error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 p-8 rounded-2xl bg-slate-900/60 backdrop-blur-xl border border-slate-800 shadow-2xl text-center">
        <div className="flex flex-col items-center">
          <div className="p-4 bg-red-500/10 rounded-full border border-red-500/20 text-red-500 mb-4 animate-pulse">
            <AlertCircle className="h-12 w-12" />
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Application Error
          </h2>
          <p className="mt-2 text-sm text-slate-450">
            An unexpected error occurred while rendering this page.
          </p>
          {error.digest && (
            <div className="mt-4 p-2.5 bg-slate-950/80 rounded-lg text-xs font-mono text-slate-500 border border-slate-800">
              Error Digest: {error.digest}
            </div>
          )}
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6">
          <button
            onClick={() => unstable_retry()}
            className="inline-flex items-center justify-center px-5 py-2.5 border border-transparent text-sm font-semibold rounded-lg text-slate-950 bg-teal-400 hover:bg-teal-350 transition-all duration-200 shadow-lg shadow-teal-500/10 hover:shadow-teal-400/20 focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center px-5 py-2.5 border border-slate-800 text-sm font-semibold rounded-lg text-slate-300 bg-slate-850 hover:bg-slate-800 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <Home className="mr-2 h-4 w-4" />
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
