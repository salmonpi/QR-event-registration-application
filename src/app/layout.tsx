import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Fira_Code } from "next/font/google";
import LayoutWrapper from "@/components/LayoutWrapper";
import { prisma } from "@/lib/prisma";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
});

const firaCode = Fira_Code({
  variable: "--font-fira-code",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "QR Event Pass Manager",
  description: "Next-gen QR event registration and check-in system",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Fetch existing events to pass to the sidebar event list
  const events = await prisma.event.findMany({
    orderBy: { date: "desc" },
  });

  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${firaCode.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-background text-foreground selection:bg-teal-500/30 selection:text-teal-200">
        {/* Decorative background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[350px] bg-gradient-to-b from-teal-500/10 to-transparent blur-3xl pointer-events-none -z-10" />

        <LayoutWrapper
          events={events}
          footer={
            <footer className="w-full border-t border-slate-900/80 bg-slate-950/20 py-6 text-center text-xs text-slate-500 shrink-0">
              <div className="mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p>© {new Date().getFullYear()} QR Pass. All rights reserved.</p>
                <div className="flex gap-4 font-medium">
                  <a href="#" className="hover:text-slate-350 transition-colors">Privacy</a>
                  <a href="#" className="hover:text-slate-350 transition-colors">Terms</a>
                </div>
              </div>
            </footer>
          }
        >
          {children}
        </LayoutWrapper>
      </body>
    </html>
  );
}
