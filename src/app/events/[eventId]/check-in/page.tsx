'use client';

import React, { useState, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import { Camera, CheckCircle2, AlertOctagon, AlertTriangle, RefreshCw, ArrowLeft, Home } from "lucide-react";
import Link from "next/link";

interface ScanResult {
  success: boolean;
  code?: string;
  message: string;
  attendee?: {
    fullName: string;
    registrationNumber: string;
    email: string;
    checkInTimestamp?: string;
  };
}

export default function EventScanPage() {
  const params = useParams();
  const eventId = params.eventId as string;

  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [scannerError, setScannerError] = useState<string | null>(null);
  const isProcessingRef = useRef(false);

  useEffect(() => {
    let scanner: any = null;

    const initializeScanner = async () => {
      try {
        const { Html5QrcodeScanner } = await import("html5-qrcode");
        
        scanner = new Html5QrcodeScanner(
          "reader",
          {
            fps: 6,
            qrbox: (width: number, height: number) => {
              const size = Math.min(width, height) * 0.7;
              return { width: size, height: size };
            },
            aspectRatio: 1.0,
            showTorchButtonIfSupported: true,
          },
          /* verbose= */ false
        );

        const onScanSuccess = async (decodedText: string) => {
          // Lock state to prevent duplicate parallel API posts
          if (isProcessingRef.current) return;
          isProcessingRef.current = true;
          setIsProcessing(true);

          try {
            const response = await fetch("/api/checkin", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ qr_hash: decodedText, eventId }),
            });

            const data = await response.json();

            if (response.ok && data.success) {
              setScanResult({
                success: true,
                message: data.message,
                attendee: data.attendee,
              });
            } else {
              setScanResult({
                success: false,
                code: data.code,
                message: data.error || "Failed to process pass.",
                attendee: data.attendee,
              });
            }
          } catch (err) {
            console.error("Network Error during check-in:", err);
            setScanResult({
              success: false,
              message: "Network Error: Could not reach the verification API.",
            });
          }

          // Show feedback for 3 seconds, then resume scanning
          setTimeout(() => {
            setScanResult(null);
            setIsProcessing(false);
            isProcessingRef.current = false;
          }, 3000);
        };

        const onScanFailure = (error: any) => {
          // Silent scan fail (common as camera frames scan for QR)
        };

        scanner.render(onScanSuccess, onScanFailure);
      } catch (err: any) {
        console.error("Scanner Initialization Failure:", err);
        setScannerError("Camera permissions denied or hardware not found.");
      }
    };

    initializeScanner();

    return () => {
      if (scanner) {
        scanner.clear().catch((error: any) => {
          console.error("Failed to clear html5-qrcode scanner:", error);
        });
      }
    };
  }, [eventId]);

  return (
    <div className="max-w-xl mx-auto space-y-6 py-2 relative">
      {/* Title */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-2">
          <Camera className="h-6 w-6 text-teal-400" />
          <h2 className="text-xl font-bold text-white tracking-tight">QR Check-In Scanner</h2>
        </div>
        <p className="text-sm text-slate-400">
          Point the camera at an attendee's QR pass to record their arrival for this event.
        </p>
      </div>

      {/* Scanner Wrapper Container */}
      <div className="relative rounded-2xl border border-slate-800 bg-slate-950/60 overflow-hidden shadow-2xl aspect-square w-full max-w-md mx-auto">
        {/* html5-qrcode target anchor */}
        <div id="reader" className="w-full h-full" />

        {/* Scanner Loading / Error Fallbacks */}
        {scannerError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-slate-950/90 space-y-4">
            <AlertOctagon className="h-12 w-12 text-red-500 animate-pulse" />
            <h3 className="text-sm font-bold text-white">Scanner Unavailable</h3>
            <p className="text-xs text-slate-400 max-w-xs">{scannerError}</p>
          </div>
        )}

        {/* Scanning Overlay (Standard state when camera is on and ready) */}
        {!scanResult && !scannerError && (
          <div className="absolute inset-0 border-[3px] border-slate-800 pointer-events-none flex flex-col justify-between p-8">
            <div className="flex justify-between w-full">
              <div className="w-8 h-8 border-t-4 border-l-4 border-teal-500 rounded-tl-md" />
              <div className="w-8 h-8 border-t-4 border-r-4 border-teal-500 rounded-tr-md" />
            </div>
            <div className="flex justify-between w-full">
              <div className="w-8 h-8 border-b-4 border-l-4 border-teal-500 rounded-bl-md" />
              <div className="w-8 h-8 border-b-4 border-r-4 border-teal-500 rounded-br-md" />
            </div>
          </div>
        )}

        {/* Large Visual Feedback Overlay */}
        {scanResult && (
          <div className={`absolute inset-0 flex flex-col items-center justify-center p-6 text-center backdrop-blur-md animate-fade-in ${
            scanResult.success 
              ? "bg-emerald-950/90 border-4 border-emerald-500" 
              : scanResult.code === "ALREADY_CHECKED_IN"
                ? "bg-amber-950/90 border-4 border-amber-500"
                : "bg-red-950/90 border-4 border-red-500"
          }`}>
            {scanResult.success ? (
              <>
                <CheckCircle2 className="h-16 w-16 text-emerald-400 animate-bounce" />
                <h2 className="text-xl font-black text-white mt-4 tracking-tight">
                  ACCESS GRANTED
                </h2>
                {scanResult.attendee && (
                  <div className="mt-4 space-y-1">
                    <p className="text-lg font-bold text-white">{scanResult.attendee.fullName}</p>
                    <p className="text-xs font-mono text-emerald-300">{scanResult.attendee.registrationNumber}</p>
                    <p className="text-xs text-slate-350">{scanResult.attendee.email}</p>
                  </div>
                )}
              </>
            ) : scanResult.code === "ALREADY_CHECKED_IN" ? (
              <>
                <AlertTriangle className="h-16 w-16 text-amber-455 animate-pulse" />
                <h2 className="text-xl font-black text-white mt-4 tracking-tight">
                  ALREADY CHECKED IN
                </h2>
                {scanResult.attendee && (
                  <div className="mt-4 space-y-1">
                    <p className="text-lg font-bold text-white">{scanResult.attendee.fullName}</p>
                    <p className="text-xs font-mono text-amber-300">{scanResult.attendee.registrationNumber}</p>
                    <p className="text-xs text-slate-300">
                      Timestamp: {scanResult.attendee.checkInTimestamp ? new Date(scanResult.attendee.checkInTimestamp).toLocaleTimeString() : ""}
                    </p>
                  </div>
                )}
              </>
            ) : (
              <>
                <AlertOctagon className="h-16 w-16 text-red-500 animate-pulse" />
                <h2 className="text-xl font-black text-white mt-4 tracking-tight">
                  ACCESS DENIED
                </h2>
                <p className="text-sm font-semibold text-red-400 mt-3 max-w-xs px-4">
                  {scanResult.message}
                </p>
              </>
            )}
            
            <div className="absolute bottom-6 flex items-center gap-1.5 text-[10px] font-semibold text-slate-400">
              <RefreshCw className="h-3 w-3 animate-spin" />
              Resuming scanner shortly...
            </div>
          </div>
        )}
      </div>

      {/* Back Controls */}
      <div className="flex gap-4 justify-center">
        <Link
          href={`/events/${eventId}/dashboard`}
          className="inline-flex items-center justify-center px-5 py-2.5 border border-slate-800 text-xs font-semibold rounded-lg text-slate-300 bg-slate-900/40 hover:bg-slate-800 transition-all duration-200"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Event Dashboard
        </Link>
        <Link
          href="/"
          className="inline-flex items-center justify-center px-5 py-2.5 border border-slate-800 text-xs font-semibold rounded-lg text-slate-300 bg-slate-900/40 hover:bg-slate-800 transition-all duration-200"
        >
          <Home className="mr-2 h-4 w-4" />
          Hub Portal
        </Link>
      </div>
    </div>
  );
}
