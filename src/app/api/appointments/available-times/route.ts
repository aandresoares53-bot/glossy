import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function minutesToTime(m: number): string {
  const h = Math.floor(m / 60);
  const min = m % 60;
  return `${h.toString().padStart(2, "0")}:${min.toString().padStart(2, "0")}`;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");
  const serviceId = searchParams.get("serviceId");
  const dateStr = searchParams.get("date"); // "YYYY-MM-DD"

  if (!userId || !serviceId || !dateStr) {
    return NextResponse.json({ times: [] });
  }

  // Parse date as UTC midnight to match how appointments are stored
  const [year, month, day] = dateStr.split("-").map(Number);
  const dateUTC = new Date(Date.UTC(year, month - 1, day));
  const dayOfWeek = dateUTC.getUTCDay(); // 0=Sun … 6=Sat

  const dayStart = dateUTC;
  const dayEnd = new Date(Date.UTC(year, month - 1, day + 1));

  const excludeId = searchParams.get("excludeId");

  const [service, workingHour, blockedDate, existingAppointments, userSettings] = await Promise.all([
    prisma.service.findFirst({ where: { id: serviceId, userId } }),
    prisma.workingHours.findFirst({ where: { userId, dayOfWeek, isActive: true } }),
    prisma.blockedDate.findFirst({
      where: { userId, date: { gte: dayStart, lt: dayEnd } },
    }),
    prisma.appointment.findMany({
      where: {
        userId,
        date: { gte: dayStart, lt: dayEnd },
        status: { notIn: ["CANCELLED"] },
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    }),
    prisma.user.findUnique({ where: { id: userId }, select: { appointmentBuffer: true } }),
  ]);

  if (!service || !workingHour || blockedDate) {
    return NextResponse.json({ times: [] });
  }

  const buffer = userSettings?.appointmentBuffer ?? 15;
  const startMin = timeToMinutes(workingHour.startTime);
  const endMin = timeToMinutes(workingHour.endTime);
  const lunchStart = workingHour.lunchStart ? timeToMinutes(workingHour.lunchStart) : null;
  const lunchEnd = workingHour.lunchEnd ? timeToMinutes(workingHour.lunchEnd) : null;
  const duration = service.duration;

  const bookedSlots = existingAppointments.map((a) => ({
    start: timeToMinutes(a.startTime),
    end: timeToMinutes(a.endTime),
  }));

  // Check if requested date is today (compare UTC dates)
  const nowUTC = new Date();
  const todayUTC = new Date(Date.UTC(nowUTC.getUTCFullYear(), nowUTC.getUTCMonth(), nowUTC.getUTCDate()));
  const isToday = dateUTC.getTime() === todayUTC.getTime();
  // Add 30-min buffer for same-day bookings, based on local time
  const currentMin = isToday ? nowUTC.getHours() * 60 + nowUTC.getMinutes() + 30 : 0;

  const availableTimes: string[] = [];
  for (let t = startMin; t + duration <= endMin; t += 30) {
    if (t < currentMin) continue;
    if (lunchStart !== null && lunchEnd !== null) {
      if (t >= lunchStart && t < lunchEnd) continue;
      if (t < lunchStart && t + duration > lunchStart) continue;
    }
    const overlaps = bookedSlots.some((s) => t < s.end + buffer && t + duration > s.start);
    if (!overlaps) {
      availableTimes.push(minutesToTime(t));
    }
  }

  return NextResponse.json({ times: availableTimes });
}
