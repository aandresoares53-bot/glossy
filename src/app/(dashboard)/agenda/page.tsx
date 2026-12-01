export const dynamic = 'force-dynamic'

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AgendaView from "./AgendaView";

export default async function AgendaPage() {
  const session = await auth();
  const userId = session!.user!.id!;

  const appointments = await prisma.appointment.findMany({
    where: { userId },
    include: { service: true },
    orderBy: [{ date: "asc" }, { startTime: "asc" }],
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-[#2D2A2B]">Agenda</h1>
        <p className="text-[#9B8A8F] mt-1">Gerencie seus agendamentos</p>
      </div>
      <AgendaView appointments={appointments} />
    </div>
  );
}
