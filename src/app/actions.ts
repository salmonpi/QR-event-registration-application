'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function createDemoRegistration() {
  const firstNames = ['Alex', 'Jordan', 'Taylor', 'Morgan', 'Casey', 'Sam', 'Jamie', 'Robin', 'Drew', 'Pat'];
  const lastNames = ['Smith', 'Jones', 'Miller', 'Davis', 'Garcia', 'Rodriguez', 'Wilson', 'Thomas', 'Anderson', 'Taylor'];
  
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  const fullName = `${firstName} ${lastName}`;
  const regNo = 'REG-' + Math.floor(100000 + Math.random() * 900000);
  const phone = '+1 (555) ' + Math.floor(100 + Math.random() * 900) + '-' + Math.floor(1000 + Math.random() * 9000);
  const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`;
  const qrHash = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  
  await prisma.registration.create({
    data: {
      event_id: 'EVT-2026-CONF',
      full_name: fullName,
      registration_number: regNo,
      phone_number: phone,
      email: email,
      qr_hash: qrHash,
      check_in_status: false,
    },
  });
  
  revalidatePath('/');
}

export async function toggleCheckIn(id: string, currentStatus: boolean) {
  await prisma.registration.update({
    where: { id },
    data: {
      check_in_status: !currentStatus,
      check_in_timestamp: !currentStatus ? new Date() : null,
    },
  });
  
  revalidatePath('/');
}

export async function checkInByCode(formData: FormData) {
  const code = formData.get('code')?.toString().trim();
  if (!code) return;

  const attendee = await prisma.registration.findFirst({
    where: {
      OR: [
        { registration_number: code },
        { qr_hash: code }
      ]
    }
  });

  if (!attendee) {
    redirect(`/checkin?error=${encodeURIComponent(`No attendee found with code "${code}"`)}`);
  }

  await prisma.registration.update({
    where: { id: attendee.id },
    data: {
      check_in_status: true,
      check_in_timestamp: new Date()
    }
  });

  revalidatePath('/');
  redirect(`/checkin?success=${encodeURIComponent(`Successfully checked in ${attendee.full_name}!`)}`);
}

export interface EventFormState {
  success: boolean | null;
  message: string | null;
  error: string | null;
}

export async function createEvent(prevState: EventFormState, formData: FormData): Promise<EventFormState> {
  try {
    const name = formData.get('name')?.toString().trim();
    const dateStr = formData.get('date')?.toString().trim();
    const location = formData.get('location')?.toString().trim();
    const description = formData.get('description')?.toString().trim() || null;

    if (!name || !dateStr || !location) {
      return { success: false, message: null, error: "Name, date, and location are required." };
    }

    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
      return { success: false, message: null, error: "Invalid date format." };
    }

    const event = await prisma.event.create({
      data: {
        name,
        date,
        location,
        description,
      },
    });

    revalidatePath('/');
    return { success: true, message: `Event "${event.name}" created successfully!`, error: null };
  } catch (error: any) {
    console.error("Error creating event:", error);
    return { success: false, message: null, error: error.message || "Failed to create event." };
  }
}

export async function deleteEvent(eventId: string): Promise<{ success: boolean; error?: string }> {
  try {
    // Delete all registrations for this event first
    await prisma.registration.deleteMany({
      where: { event_id: eventId },
    });

    // Delete the event itself
    await prisma.event.delete({
      where: { id: eventId },
    });

    revalidatePath('/');
    return { success: true };
  } catch (error: any) {
    console.error("Error deleting event:", error);
    return { success: false, error: error.message || "Failed to delete event." };
  }
}
