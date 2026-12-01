export const dynamic = 'force-dynamic'

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import RelatoriosClient from "./RelatoriosClient";

export default async function RelatoriosPage() {
  const session = await auth();
  const userId = session!.user!.id!;

  const now = new Date();
  const months: { label: string; appointments: { date: Date; price: number; status: string; service: { name: string }; clientName: string }[] }[] = [];

  for (let i = 5; i >= 0; i--) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59);
    const appointments = await prisma.appointment.findMany({
      where: { userId, date: { gte: start, lte: end }, status: { not: "CANCELLED" } },
      include: { service: true },
      orderBy: { date: "asc" },
    });
    months.push({
      label: start.toLocaleDateString("pt-BR", { month: "short", year: "2-digit" }),
      appointments,
    });
  }

  const topServices = await prisma.appointment.groupBy({
    by: ["serviceId"],
    where: { userId, status: { not: "CANCELLED" } },
    _count: { serviceId: true },
    _sum: { price: true },
    orderBy: { _count: { serviceId: "desc" } },
    take: 5,
  });

  const serviceNames = await prisma.service.findMany({ where: { id: { in: topServices.map(s => s.serviceId) } }, select: { id: true, name: true } });

  const topServicesWithNames = topServices.map(s => ({
    name: serviceNames.find(sn => sn.id === s.serviceId)?.name || "?",
    count: s._count.serviceId,
    revenue: s._sum.price || 0,
  }));

  const allCompleted = await prisma.appointment.findMany({
    where: { userId, status: "COMPLETED" },
    include: { service: true },
    orderBy: { date: "desc" },
  });

  return <RelatoriosClient months={months} topServices={topServicesWithNames} allAppointments={allCompleted} />;
}
