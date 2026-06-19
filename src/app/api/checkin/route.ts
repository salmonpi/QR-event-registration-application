import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { qr_hash, eventId } = body;

    if (!qr_hash) {
      return NextResponse.json(
        { error: "Invalid Request: QR code data is missing." },
        { status: 400 }
      );
    }

    // Find the registrant matching the hash
    const registration = await prisma.registration.findUnique({
      where: { qr_hash },
    });

    if (!registration || (eventId && registration.event_id !== eventId)) {
      return NextResponse.json(
        { success: false, error: "Invalid Pass: No registration matches this QR pass for this event." },
        { status: 404 }
      );
    }

    // If attendee is already checked in, return warning info
    if (registration.check_in_status) {
      return NextResponse.json({
        success: false,
        code: "ALREADY_CHECKED_IN",
        error: `${registration.full_name} is already checked in.`,
        attendee: {
          fullName: registration.full_name,
          registrationNumber: registration.registration_number,
          email: registration.email,
          checkInTimestamp: registration.check_in_timestamp,
        }
      });
    }

    // Update check-in status and timestamp in SQLite
    const updated = await prisma.registration.update({
      where: { id: registration.id },
      data: {
        check_in_status: true,
        check_in_timestamp: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      message: `Successfully checked in ${updated.full_name}!`,
      attendee: {
        fullName: updated.full_name,
        registrationNumber: updated.registration_number,
        email: updated.email,
        checkInTimestamp: updated.check_in_timestamp,
      }
    });

  } catch (error: any) {
    console.error("API Check-In Error:", error);
    return NextResponse.json(
      { error: "An internal server error occurred while processing check-in." },
      { status: 500 }
    );
  }
}
