import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendWhatsApp } from "@/lib/whatsapp";

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const tomorrowStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
  const tomorrowEnd   = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 2));

  const appointments = await prisma.appointment.findMany({
    where: {
      date: { gte: tomorrowStart, lt: tomorrowEnd },
      status: { in: ["PENDING", "CONFIRMED"] },
      clientPhone: { not: "" },
    },
    include: {
      service: true,
      user: { select: { studioName: true, name: true } },
    },
  });

  let sent = 0;
  for (const appt of appointments) {
    const dateStr = appt.date.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
    const studioName = appt.user?.studioName || appt.user?.name || "Studio";
    await sendWhatsApp(
      appt.clientPhone,
      `⏰ *Lembrete de agendamento!*\n\n` +
      `Olá, *${appt.clientName}*! Lembramos que você tem um agendamento amanhã.\n\n` +
      `📋 *Serviço:* ${appt.service?.name ?? "Serviço"}\n` +
      `📅 *Data:* ${dateStr}\n` +
      `🕐 *Horário:* ${appt.startTime}\n` +
      `💅 *Studio:* ${studioName}\n\n` +
      `Aguardamos você! 💗 Se precisar cancelar ou reagendar, entre em contato.`
    );
    sent++;
  }

  return NextResponse.json({ sent, total: appointments.length });
}
