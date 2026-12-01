import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendAppointmentReminder } from "@/lib/email";

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  const dayAfter = new Date(tomorrow);
  dayAfter.setDate(dayAfter.getDate() + 1);

  const appointments = await prisma.appointment.findMany({
    where: {
      date: { gte: tomorrow, lt: dayAfter },
      status: { in: ["PENDING", "CONFIRMED"] },
    },
    include: {
      service: { select: { name: true } },
      user: { select: { email: true, name: true } },
    },
  });

  let sent = 0;
  for (const apt of appointments) {
    try {
      const dateStr = new Date(apt.date).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
      await sendAppointmentReminder({
        professionalEmail: apt.user.email,
        professionalName: apt.user.name,
        clientName: apt.clientName,
        serviceName: apt.service.name,
        date: dateStr,
        startTime: apt.startTime,
      });
      sent++;
    } catch (err) {
      console.error(`Failed to send reminder for appointment ${apt.id}:`, err);
    }
  }

  return NextResponse.json({ ok: true, total: appointments.length, sent });
}
