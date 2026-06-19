import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;

    if (!eventId) {
      return NextResponse.json(
        { error: "Invalid Request: eventId parameter is required." },
        { status: 400 }
      );
    }

    // Verify the event exists
    const event = await prisma.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      return NextResponse.json(
        { error: "Event not found." },
        { status: 404 }
      );
    }

    // Fetch all registrations for this specific event
    const registrations = await prisma.registration.findMany({
      where: { event_id: eventId },
    });

    // 1. Calculate checked-in vs absent distribution
    const checkedInCount = registrations.filter((r) => r.check_in_status).length;
    const absentCount = registrations.length - checkedInCount;

    const distribution = [
      { name: "Checked-In", value: checkedInCount },
      { name: "Absent", value: absentCount },
    ];

    // 2. Aggregate timeline check-ins grouped by hour block
    const hourlyCounts: Record<string, number> = {};

    registrations.forEach((r) => {
      if (r.check_in_status && r.check_in_timestamp) {
        const date = new Date(r.check_in_timestamp);
        // Pad hour string with double digits (e.g. 09:00)
        const hourStr = `${String(date.getHours()).padStart(2, "0")}:00`;
        hourlyCounts[hourStr] = (hourlyCounts[hourStr] || 0) + 1;
      }
    });

    // Convert hourly counts into a sorted chronological array
    const timeline = Object.keys(hourlyCounts)
      .sort()
      .map((hour) => ({
        hour,
        count: hourlyCounts[hour],
      }));

    return NextResponse.json(
      {
        distribution,
        timeline,
      },
      { status: 200 }
    );

  } catch (error: any) {
    console.error("API Event Analytics Error:", error);
    return NextResponse.json(
      { error: "An internal server error occurred while loading analytics data." },
      { status: 500 }
    );
  }
}
