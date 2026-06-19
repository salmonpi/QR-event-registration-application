'use client';

import { useEffect } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function GlobalError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error('Captured Global Error:', error);
  }, [error]);

  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full p-8 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl text-center space-y-6">
          <div className="flex flex-col items-center">
            <div className="p-4 bg-amber-500/10 rounded-full border border-amber-500/20 text-amber-500 mb-4 animate-pulse">
              <AlertTriangle className="h-12 w-12" />
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              System Error
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              A critical error occurred at the system level.
            </p>
            {error.digest && (
              <div className="mt-4 p-2.5 bg-slate-950/80 rounded-lg text-xs font-mono text-slate-500 border border-slate-800">
                System Digest: {error.digest}
              </div>
            )}
          </div>
          <div className="flex justify-center">
            <button
              onClick={() => unstable_retry()}
              className="inline-flex items-center justify-center px-5 py-2.5 border border-transparent text-sm font-semibold rounded-lg text-white bg-amber-600 hover:bg-amber-500 transition-all duration-200 shadow-lg shadow-amber-600/20 focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Reset System
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
