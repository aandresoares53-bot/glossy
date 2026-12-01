import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyCancelToken } from "@/lib/cancel-token";

export async function GET(req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const appointmentId = req.nextUrl.searchParams.get("appointmentId");

  if (!appointmentId || !token) {
    return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });
  }

  if (!verifyCancelToken(appointmentId, token)) {
    return NextResponse.json({ error: "Link inválido" }, { status: 403 });
  }

  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    include: { service: { select: { name: true } } },
  });

  if (!appointment) {
    return NextResponse.json({ error: "Agendamento não encontrado" }, { status: 404 });
  }

  return NextResponse.json({
    id: appointment.id,
    clientName: appointment.clientName,
    serviceName: appointment.service.name,
    date: appointment.date,
    startTime: appointment.startTime,
    endTime: appointment.endTime,
    status: appointment.status,
  });
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const { appointmentId } = await req.json();

  if (!appointmentId || !token) {
    return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });
  }

  if (!verifyCancelToken(appointmentId, token)) {
    return NextResponse.json({ error: "Link inválido" }, { status: 403 });
  }

  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
  });

  if (!appointment) {
    return NextResponse.json({ error: "Agendamento não encontrado" }, { status: 404 });
  }

  if (appointment.status === "CANCELLED") {
    return NextResponse.json({ error: "Agendamento já foi cancelado" }, { status: 400 });
  }

  if (appointment.status === "COMPLETED") {
    return NextResponse.json({ error: "Agendamento já concluído" }, { status: 400 });
  }

  // Require at least 2 hours notice
  const now = new Date();
  const appointmentDate = new Date(appointment.date);
  const [h, m] = appointment.startTime.split(":").map(Number);
  appointmentDate.setHours(h, m, 0, 0);
  const diffHours = (appointmentDate.getTime() - now.getTime()) / (1000 * 60 * 60);

  if (diffHours < 2) {
    return NextResponse.json({ error: "Cancelamento só é permitido com pelo menos 2 horas de antecedência" }, { status: 400 });
  }

  await prisma.appointment.update({
    where: { id: appointmentId },
    data: { status: "CANCELLED" },
  });

  return NextResponse.json({ success: true });
}
