import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const registrations = await prisma.registration.findMany({
      orderBy: { created_at: "desc" },
    });

    const total = registrations.length;
    const checkedIn = registrations.filter((r) => r.check_in_status).length;
    const pending = total - checkedIn;

    return NextResponse.json({
      success: true,
      stats: {
        total,
        checkedIn,
        pending,
      },
      registrations,
    });
  } catch (error: any) {
    console.error("Failed to fetch registrations for admin:", error);
    return NextResponse.json(
      { error: "Failed to load registrations data." },
      { status: 500 }
    );
  }
}
