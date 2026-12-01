import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { format } from "date-fns";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = session.user.id;

  const { serviceId, clientName, clientPhone, clientNotes, date, startTime } = await req.json();

  const service = await prisma.service.findFirst({ where: { id: serviceId, userId } });
  if (!service) return NextResponse.json({ error: "Serviço não encontrado" }, { status: 404 });

  const [h, m] = startTime.split(":").map(Number);
  const start = new Date(date);
  start.setHours(h, m, 0, 0);
  const endTime = format(new Date(start.getTime() + service.duration * 60000), "HH:mm");

  let client = await prisma.client.findFirst({ where: { userId, phone: clientPhone } });
  if (!client) {
    client = await prisma.client.create({ data: { userId, name: clientName, phone: clientPhone } });
  }

  const appointment = await prisma.appointment.create({
    data: { userId, serviceId, clientId: client.id, clientName, clientPhone, clientNotes: clientNotes || "", date: new Date(date), startTime, endTime, price: service.price, status: "PENDING" },
    include: { service: true },
  });

  return NextResponse.json(appointment);
}
