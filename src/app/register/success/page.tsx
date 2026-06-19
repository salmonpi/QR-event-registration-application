import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import Link from "next/link";
import { Download, Calendar, MapPin, User, Mail, IdCard, Home, ArrowLeft } from "lucide-react";

export default async function RegisterSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ hash?: string }>;
}) {
  const resolvedParams = await searchParams;
  const hash = resolvedParams.hash;

  if (!hash) {
    notFound();
  }

  // Fetch the registration details from SQLite
  const registration = await prisma.registration.findUnique({
    where: { qr_hash: hash },
  });

  if (!registration) {
    notFound();
  }

  // Fetch the event details dynamically
  const event = await prisma.event.findUnique({
    where: { id: registration.event_id },
  });

  // Generate the visual QR code (base64 data URL)
  let qrCodeDataUrl = "";
  try {
    qrCodeDataUrl = await QRCode.toDataURL(hash, {
      width: 300,
      margin: 1,
      errorCorrectionLevel: "H",
      color: {
        dark: "#0b0f19", // Dark Slate matching theme
        light: "#ffffff",
      },
    });
  } catch (err) {
    console.error("Failed to generate QR Code:", err);
  }

  const eventName = event ? event.name : "Official Event Pass";
  const eventLocation = event ? event.location : "Convention Center";
  const eventDate = event 
    ? new Date(event.date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
    : "Oct 12-14, 2026";

  return (
    <div className="max-w-xl mx-auto space-y-8 animate-fade-in py-2">
      {/* Title */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">
          Registration Confirmed!
        </h1>
        <p className="text-sm text-slate-400">
          Your access pass has been successfully generated. Keep it safe!
        </p>
      </div>

      {/* Ticket Pass Container */}
      <div className="relative rounded-3xl border border-slate-800 bg-slate-900/30 backdrop-blur-xl shadow-2xl overflow-hidden">
        {/* Ticket Header background */}
        <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-teal-500 via-emerald-400 to-teal-400" />
        
        {/* Main Pass Section */}
        <div className="p-8 space-y-8">
          {/* Event branding */}
          <div className="flex justify-between items-start border-b border-slate-800/80 pb-6">
            <div className="space-y-1">
              <span className="text-[10px] font-semibold text-teal-400 uppercase tracking-widest">
                Official Access Pass
              </span>
              <h2 className="text-xl font-bold text-white tracking-tight">
                {eventName}
              </h2>
            </div>
            <div className="px-2.5 py-1 text-[10px] font-bold text-teal-400 bg-teal-500/10 border border-teal-500/25 rounded-md">
              ENTRY PASS
            </div>
          </div>

          {/* QR Code Graphic */}
          <div className="flex flex-col items-center justify-center py-2">
            <div className="p-4 bg-white rounded-2xl border-4 border-slate-800/20 shadow-inner max-w-[200px] sm:max-w-[220px]">
              {qrCodeDataUrl ? (
                <img
                  src={qrCodeDataUrl}
                  alt="Attendee Access QR Code"
                  className="w-full h-auto aspect-square object-contain"
                />
              ) : (
                <div className="w-[180px] h-[180px] flex items-center justify-center text-slate-400">
                  QR Error
                </div>
              )}
            </div>
            <span className="text-[10px] font-mono text-slate-500 mt-4 tracking-wider select-all">
              ID: {registration.qr_hash.substring(0, 16)}...
            </span>
          </div>

          {/* Dotted separator with circle notches */}
          <div className="relative flex items-center justify-center my-2">
            <div className="absolute -left-11 w-6 h-6 bg-[#090d16] border-r border-slate-800 rounded-full" />
            <div className="w-full border-t border-dashed border-slate-800" />
            <div className="absolute -right-11 w-6 h-6 bg-[#090d16] border-l border-slate-800 rounded-full" />
          </div>

          {/* Attendee Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
            <div className="space-y-4">
              <div className="space-y-1">
                <span className="text-xs text-slate-500 uppercase tracking-wider block">Attendee</span>
                <span className="font-bold text-white">{registration.full_name}</span>
              </div>
              
              <div className="space-y-1">
                <span className="text-xs text-slate-500 uppercase tracking-wider block">Reg Code</span>
                <span className="font-mono text-slate-350">{registration.registration_number}</span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <span className="text-xs text-slate-500 uppercase tracking-wider block">Email</span>
                <span className="text-slate-300 truncate block">{registration.email}</span>
              </div>
              
              <div className="space-y-1">
                <span className="text-xs text-slate-500 uppercase tracking-wider block">Phone</span>
                <span className="text-slate-300">{registration.phone_number}</span>
              </div>
            </div>
          </div>

          {/* Event schedule details */}
          <div className="pt-4 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-teal-400 shrink-0" />
              <span>{eventDate}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-teal-400 shrink-0" />
              <span className="truncate">{eventLocation}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        {qrCodeDataUrl && (
          <a
            href={qrCodeDataUrl}
            download={`event-pass-${registration.registration_number}.png`}
            className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-sm font-semibold rounded-lg text-slate-950 bg-teal-400 hover:bg-teal-350 transition-all duration-200 shadow-lg shadow-teal-500/10 hover:shadow-teal-400/20 text-center cursor-pointer"
          >
            <Download className="mr-2 h-4 w-4" />
            Download Pass
          </a>
        )}
        <Link
          href={event ? `/events/${event.id}/register` : "/register"}
          className="inline-flex items-center justify-center px-6 py-3 border border-slate-800 text-sm font-semibold rounded-lg text-slate-300 bg-slate-900/40 hover:bg-slate-800 transition-all duration-200 text-center"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Register Another
        </Link>
        <Link
          href={event ? `/events/${event.id}/dashboard` : "/"}
          className="inline-flex items-center justify-center px-6 py-3 border border-slate-800 text-sm font-semibold rounded-lg text-slate-300 bg-slate-900/40 hover:bg-slate-800 transition-all duration-200 text-center"
        >
          <Home className="mr-2 h-4 w-4" />
          Dashboard
        </Link>
      </div>
    </div>
  );
}
