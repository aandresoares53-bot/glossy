import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");
  const serviceId = searchParams.get("serviceId");

  if (!userId || !serviceId) return NextResponse.json({ date: null });

  const [service, workingHours, blockedDates] = await Promise.all([
    prisma.service.findFirst({ where: { id: serviceId, userId } }),
    prisma.workingHours.findMany({ where: { userId, isActive: true } }),
    prisma.blockedDate.findMany({ where: { userId }, select: { date: true } }),
  ]);

  if (!service || workingHours.length === 0) return NextResponse.json({ date: null });

  const workingDayMap = new Map(workingHours.map((wh) => [wh.dayOfWeek, wh]));
  const blockedSet = new Set(
    blockedDates.map((b) => {
      const d = b.date;
      return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
    })
  );

  const now = new Date();
  const duration = service.duration;

  // Search up to 60 days ahead
  for (let offset = 0; offset < 60; offset++) {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + offset));
    const dayOfWeek = date.getUTCDay();
    const dateStr = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;

    if (!workingDayMap.has(dayOfWeek)) continue;
    if (blockedSet.has(dateStr)) continue;

    const wh = workingDayMap.get(dayOfWeek)!;
    const startMin = timeToMinutes(wh.startTime);
    const endMin = timeToMinutes(wh.endTime);
    const lunchStart = wh.lunchStart ? timeToMinutes(wh.lunchStart) : null;
    const lunchEnd = wh.lunchEnd ? timeToMinutes(wh.lunchEnd) : null;

    const dayEnd = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + 1));
    const appointments = await prisma.appointment.findMany({
      where: { userId, date: { gte: date, lt: dayEnd }, status: { notIn: ["CANCELLED"] } },
    });

    const bookedSlots = appointments.map((a) => ({
      start: timeToMinutes(a.startTime),
      end: timeToMinutes(a.endTime),
    }));

    // Same-day buffer
    const isToday = offset === 0;
    const currentMin = isToday ? now.getHours() * 60 + now.getMinutes() + 30 : 0;

    let hasAvailable = false;
    for (let t = startMin; t + duration <= endMin; t += 30) {
      if (t < currentMin) continue;
      if (lunchStart !== null && lunchEnd !== null) {
        if (t >= lunchStart && t < lunchEnd) continue;
        if (t < lunchStart && t + duration > lunchStart) continue;
      }
      const overlaps = bookedSlots.some((s) => t < s.end + 15 && t + duration > s.start);
      if (!overlaps) { hasAvailable = true; break; }
    }

    if (hasAvailable) return NextResponse.json({ date: dateStr });
  }

  return NextResponse.json({ date: null });
}
