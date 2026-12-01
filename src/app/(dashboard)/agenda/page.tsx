export const dynamic = 'force-dynamic'

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AgendaView from "./AgendaView";

export default async function AgendaPage() {
  const session = await auth();
  const userId = session!.user!.id!;

  const [appointments, services] = await Promise.all([
    prisma.appointment.findMany({
      where: { userId },
      include: { service: true },
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
    }),
    prisma.service.findMany({
      where: { userId },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.6rem,4vw,2.2rem)", fontWeight: 700, color: "#2D2A2B", lineHeight: 1.2, marginBottom: 6 }}>
          Agenda
        </h1>
        <p style={{ color: "#9B8A8F", fontSize: "0.9rem" }}>Gerencie seus agendamentos</p>
      </div>
      <AgendaView appointments={appointments} services={services} />
    </div>
  );
}
