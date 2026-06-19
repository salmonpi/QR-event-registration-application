import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { fullName, registrationNumber, phoneNumber, email, eventId } = body;

    // Validate fields
    if (!fullName || !registrationNumber || !phoneNumber || !email) {
      return NextResponse.json(
        { error: "All fields (Full Name, Registration Number, Phone Number, and Email) are required." },
        { status: 400 }
      );
    }

    // Check email pattern
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    // Check phone number length/presence
    if (phoneNumber.trim().length < 5) {
      return NextResponse.json(
        { error: "Please provide a valid phone number." },
        { status: 400 }
      );
    }

    // Generate unique, cryptographically secure hash
    const qrHash = crypto.randomBytes(24).toString("hex");

    // Save record to SQLite database
    const registration = await prisma.registration.create({
      data: {
        event_id: eventId || "EVT-2026-CONF", // Default event id if none provided
        full_name: fullName.trim(),
        registration_number: registrationNumber.trim(),
        phone_number: phoneNumber.trim(),
        email: email.trim().toLowerCase(),
        qr_hash: qrHash,
        check_in_status: false,
      },
    });

    return NextResponse.json(
      { success: true, hash: registration.qr_hash },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("API Registration Error:", error);
    
    // Handle unique constraints or parsing errors
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: "This registration number or email has already been registered." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "An internal server error occurred while processing your registration." },
      { status: 500 }
    );
  }
}
