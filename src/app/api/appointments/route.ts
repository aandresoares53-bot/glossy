import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { addMinutes, format } from "date-fns";
import { sendNewAppointmentNotification } from "@/lib/email";
import { generateCancelToken } from "@/lib/cancel-token";
import { sendAppointmentConfirmation } from "@/lib/whatsapp";

export async function POST(req: NextRequest) {
  try {
    const { userId, serviceId, clientName, clientPhone, clientNotes, date, startTime } = await req.json();

    const service = await prisma.service.findFirst({
      where: { id: serviceId, userId },
    });

    if (!service) return NextResponse.json({ error: "Serviço não encontrado" }, { status: 404 });

    const [h, m] = startTime.split(":").map(Number);
    const start = new Date(date);
    start.setHours(h, m, 0, 0);
    const end = new Date(start.getTime() + service.duration * 60000);
    const endTime = format(end, "HH:mm");

    // Find or create client
    let client = await prisma.client.findFirst({
      where: { userId, phone: clientPhone },
    });

    if (!client) {
      client = await prisma.client.create({
        data: { userId, name: clientName, phone: clientPhone },
      });
    }

    const appointment = await prisma.appointment.create({
      data: {
        userId,
        serviceId,
        clientId: client.id,
        clientName,
        clientPhone,
        clientNotes,
        date: new Date(date),
        startTime,
        endTime,
        price: service.price,
        status: "PENDING",
      },
    });

    // Send notifications (non-blocking)
    prisma.user.findUnique({ where: { id: userId }, select: { email: true, name: true, studioName: true } })
      .then(async (professional) => {
        if (!professional) return;
        const dateStr = new Date(date).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
        await Promise.allSettled([
          sendNewAppointmentNotification({
            professionalEmail: professional.email,
            professionalName: professional.name,
            clientName,
            clientPhone,
            serviceName: service.name,
            date: dateStr,
            startTime,
            notes: clientNotes,
          }),
          sendAppointmentConfirmation({
            clientName,
            clientPhone,
            serviceName: service.name,
            date: dateStr,
            startTime,
            studioName: professional.studioName || professional.name,
          }),
        ]);
      })
      .catch(console.error);

    const cancelToken = generateCancelToken(appointment.id);
    return NextResponse.json({ ...appointment, cancelToken });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const appointments = await prisma.appointment.findMany({
    where: { userId: session.user.id },
    include: { service: true },
    orderBy: [{ date: "desc" }, { startTime: "asc" }],
  });

  return NextResponse.json(appointments);
}
