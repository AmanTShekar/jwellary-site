import { prisma } from "@/lib/prisma";
import type { BookingType, BookingStatus } from "@prisma/client";

export interface CreateBookingInput {
  userId: string;
  type: BookingType;
  date: string; // ISO date string
  notes?: string;
}

export async function createBooking(input: CreateBookingInput) {
  return prisma.booking.create({
    data: {
      userId: input.userId,
      type: input.type,
      date: new Date(input.date),
      notes: input.notes,
      status: "PENDING",
    },
    select: {
      id: true,
      type: true,
      date: true,
      status: true,
      notes: true,
      createdAt: true,
    },
  });
}

export async function getUserBookings(userId: string) {
  return prisma.booking.findMany({
    where: { userId },
    orderBy: { date: "desc" },
    select: {
      id: true,
      type: true,
      date: true,
      status: true,
      notes: true,
      createdAt: true,
    },
  });
}

export async function cancelBooking(bookingId: string, userId: string) {
  const booking = await prisma.booking.findFirst({
    where: { id: bookingId, userId },
  });
  if (!booking) throw new Error("Booking not found");
  return prisma.booking.update({
    where: { id: bookingId },
    data: { status: "CANCELLED" },
  });
}

export async function getAllBookings(page = 1, limit = 20) {
  const [data, total] = await Promise.all([
    prisma.booking.findMany({
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        type: true,
        date: true,
        status: true,
        notes: true,
        createdAt: true,
        user: { select: { id: true, name: true, email: true, phone: true } },
      },
    }),
    prisma.booking.count(),
  ]);
  return { data, total, page, limit };
}

export async function updateBookingStatus(bookingId: string, status: BookingStatus) {
  return prisma.booking.update({
    where: { id: bookingId },
    data: { status },
  });
}