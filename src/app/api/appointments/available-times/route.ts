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
  const dateStr = searchParams.get("date");

  if (!userId || !serviceId || !dateStr) {
    return NextResponse.json({ times: [] });
  }

  const date = new Date(dateStr);
  const dayOfWeek = date.getDay();

  const [service, workingHour, blockedDate, existingAppointments] = await Promise.all([
    prisma.service.findFirst({ where: { id: serviceId, userId } }),
    prisma.workingHours.findFirst({ where: { userId, dayOfWeek, isActive: true } }),
    prisma.blockedDate.findFirst({
      where: {
        userId,
        date: { gte: new Date(dateStr), lt: new Date(new Date(dateStr).getTime() + 86400000) },
      },
    }),
    prisma.appointment.findMany({
      where: {
        userId,
        date: { gte: new Date(dateStr), lt: new Date(new Date(dateStr).getTime() + 86400000) },
        status: { notIn: ["CANCELLED"] },
      },
    }),
  ]);

  if (!service || !workingHour || blockedDate) {
    return NextResponse.json({ times: [] });
  }

  const startMin = timeToMinutes(workingHour.startTime);
  const endMin = timeToMinutes(workingHour.endTime);
  const lunchStart = workingHour.lunchStart ? timeToMinutes(workingHour.lunchStart) : null;
  const lunchEnd = workingHour.lunchEnd ? timeToMinutes(workingHour.lunchEnd) : null;
  const duration = service.duration;

  const bookedSlots = existingAppointments.map((a) => ({
    start: timeToMinutes(a.startTime),
    end: timeToMinutes(a.endTime),
  }));

  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  const currentMin = isToday ? now.getHours() * 60 + now.getMinutes() + 30 : 0;

  const availableTimes: string[] = [];
  for (let t = startMin; t + duration <= endMin; t += 30) {
    if (t < currentMin) continue;
    if (lunchStart !== null && lunchEnd !== null) {
      if (t >= lunchStart && t < lunchEnd) continue;
      if (t < lunchStart && t + duration > lunchStart) continue;
    }
    const overlaps = bookedSlots.some((s) => t < s.end && t + duration > s.start);
    if (!overlaps) {
      availableTimes.push(minutesToTime(t));
    }
  }

  return NextResponse.json({ times: availableTimes });
}
