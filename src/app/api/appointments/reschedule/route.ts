import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyCancelToken } from "@/lib/cancel-token";
import { addMinutes, format } from "date-fns";

function timeToMin(t: string) { const [h, m] = t.split(":").map(Number); return h * 60 + m; }

export async function POST(req: NextRequest) {
  const { appointmentId, token, date, startTime } = await req.json();

  if (!appointmentId || !token || !date || !startTime) {
    return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });
  }

  if (!verifyCancelToken(appointmentId, token)) {
    return NextResponse.json({ error: "Link inválido" }, { status: 403 });
  }

  const existing = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    include: { service: true },
  });

  if (!existing) return NextResponse.json({ error: "Agendamento não encontrado" }, { status: 404 });
  if (existing.status === "CANCELLED" || existing.status === "COMPLETED") {
    return NextResponse.json({ error: "Este agendamento não pode ser reagendado" }, { status: 400 });
  }

  const newDate = new Date(date);
  const [h, m] = startTime.split(":").map(Number);
  const start = new Date(newDate);
  start.setHours(h, m, 0, 0);
  const end = addMinutes(start, existing.service.duration);
  const endTime = format(end, "HH:mm");

  const dayStart = new Date(Date.UTC(newDate.getUTCFullYear(), newDate.getUTCMonth(), newDate.getUTCDate()));
  const dayEnd   = new Date(Date.UTC(newDate.getUTCFullYear(), newDate.getUTCMonth(), newDate.getUTCDate() + 1));

  const conflicts = await prisma.appointment.findMany({
    where: {
      userId: existing.userId,
      id: { not: appointmentId },
      date: { gte: dayStart, lt: dayEnd },
      status: { notIn: ["CANCELLED"] },
    },
  });

  const newStart = timeToMin(startTime);
  const newEnd   = timeToMin(endTime);
  const buffer = 15;
  const hasConflict = conflicts.some(c => newStart < timeToMin(c.endTime) + buffer && newEnd > timeToMin(c.startTime));
  if (hasConflict) return NextResponse.json({ error: "Horário não disponível" }, { status: 409 });

  await prisma.appointment.update({
    where: { id: appointmentId },
    data: { date: newDate, startTime, endTime, status: "CONFIRMED" },
  });

  return NextResponse.json({ success: true });
}
