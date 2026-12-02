import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendPaymentConfirmation, sendCancellationNotice } from "@/lib/whatsapp";

const VALID_STATUSES = new Set(["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"]);

function timeToMin(t: string) { const [h, m] = t.split(":").map(Number); return h * 60 + m; }

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();
  const { status, date, startTime, endTime } = body;

  // Reschedule path
  if (date && startTime && endTime) {
    const existing = await prisma.appointment.findFirst({ where: { id, userId: session.user.id } });
    if (!existing) return NextResponse.json({ error: "Agendamento não encontrado" }, { status: 404 });

    const newDate = new Date(date);
    const dayStart = new Date(Date.UTC(newDate.getUTCFullYear(), newDate.getUTCMonth(), newDate.getUTCDate()));
    const dayEnd   = new Date(Date.UTC(newDate.getUTCFullYear(), newDate.getUTCMonth(), newDate.getUTCDate() + 1));

    const conflicts = await prisma.appointment.findMany({
      where: { userId: session.user.id, id: { not: id }, date: { gte: dayStart, lt: dayEnd }, status: { notIn: ["CANCELLED"] } },
    });

    const newStart = timeToMin(startTime);
    const newEnd   = timeToMin(endTime);
    const hasConflict = conflicts.some((c) => newStart < timeToMin(c.endTime) + 15 && newEnd > timeToMin(c.startTime));
    if (hasConflict) return NextResponse.json({ error: "Horário conflita com outro agendamento (incluindo intervalo de 15 min)" }, { status: 409 });

    await prisma.appointment.update({ where: { id }, data: { date: newDate, startTime, endTime, status: "CONFIRMED" } });
    return NextResponse.json({ success: true });
  }

  // Status update path
  if (!status || !VALID_STATUSES.has(status)) {
    return NextResponse.json({ error: "Status inválido" }, { status: 400 });
  }

  const appointment = await prisma.appointment.updateMany({
    where: { id, userId: session.user.id },
    data: { status },
  });

  if (appointment.count === 0) {
    return NextResponse.json({ error: "Agendamento não encontrado" }, { status: 404 });
  }

  let reviewToken: string | null = null;

  const appt = await prisma.appointment.findUnique({
    where: { id },
    include: { service: true, user: { select: { name: true, studioName: true } } },
  });

  if (status === "COMPLETED" && appt) {
    const { generateReviewToken } = await import("@/lib/review-token");
    reviewToken = generateReviewToken(id);

    if (appt.serviceId) {
      const links = await prisma.serviceMaterial.findMany({ where: { serviceId: appt.serviceId } });
      for (const link of links) {
        await prisma.material.update({
          where: { id: link.materialId },
          data: { quantity: { decrement: link.quantity } },
        });
      }
    }

    // WhatsApp: payment confirmed
    if (appt.clientPhone) {
      const dateStr = appt.date.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
      sendPaymentConfirmation({
        clientName: appt.clientName,
        clientPhone: appt.clientPhone,
        serviceName: appt.service?.name ?? "Serviço",
        date: dateStr,
        startTime: appt.startTime,
        price: Number(appt.price),
        studioName: appt.user?.studioName || appt.user?.name || "",
      }).catch(console.error);
    }
  }

  if (status === "CANCELLED" && appt?.clientPhone) {
    const dateStr = appt.date.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
    sendCancellationNotice({
      clientName: appt.clientName,
      clientPhone: appt.clientPhone,
      serviceName: appt.service?.name ?? "Serviço",
      date: dateStr,
      startTime: appt.startTime,
      studioName: appt.user?.studioName || appt.user?.name || "",
    }).catch(console.error);
  }

  return NextResponse.json({ success: true, reviewToken });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const deleted = await prisma.appointment.deleteMany({ where: { id, userId: session.user.id } });
  if (deleted.count === 0) return NextResponse.json({ error: "Agendamento não encontrado" }, { status: 404 });
  return NextResponse.json({ success: true });
}
