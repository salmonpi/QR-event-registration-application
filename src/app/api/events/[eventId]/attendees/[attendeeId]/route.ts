import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ eventId: string; attendeeId: string }> }
) {
  try {
    const { eventId, attendeeId } = await params;

    if (!eventId || !attendeeId) {
      return NextResponse.json(
        { error: "Invalid Request: eventId and attendeeId parameters are required." },
        { status: 400 }
      );
    }

    // Find the registration matching the attendeeId
    const registration = await prisma.registration.findUnique({
      where: { id: attendeeId },
    });

    // Verify existence and event ownership
    if (!registration || registration.event_id !== eventId) {
      return NextResponse.json(
        { error: "Attendee not found or does not belong to this event." },
        { status: 404 }
      );
    }

    // Securely remove the record from the SQLite database
    await prisma.registration.delete({
      where: { id: attendeeId },
    });

    return NextResponse.json({
      success: true,
      message: `Attendee ${registration.full_name} has been successfully deleted from the event.`,
    }, { status: 200 });

  } catch (error: any) {
    console.error("API Attendee Deletion Error:", error);
    return NextResponse.json(
      { error: "An internal server error occurred while processing the deletion request." },
      { status: 500 }
    );
  }
}
