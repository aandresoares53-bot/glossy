export const dynamic = 'force-dynamic'

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ConfigForm from "./ConfigForm";
import HorariosForm from "./HorariosForm";
import DatasBlockeadasForm from "./DatasBlockeadasForm";

export default async function ConfiguracoesPage() {
  const session = await auth();
  const userId = session!.user!.id!;

  const [user, workingHours, blockedDates] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, studioName: true, phone: true, bio: true, address: true, slug: true, avatarUrl: true, pixKey: true, appointmentBuffer: true, cancellationPolicy: true },
    }),
    prisma.workingHours.findMany({ where: { userId }, orderBy: { dayOfWeek: "asc" } }),
    prisma.blockedDate.findMany({ where: { userId }, orderBy: { date: "asc" } }),
  ]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.6rem,4vw,2.2rem)", fontWeight: 700, color: "#2D2A2B", lineHeight: 1.2, marginBottom: 6 }}>
          Configurações
        </h1>
        <p style={{ color: "#9B8A8F", fontSize: "0.9rem" }}>Personalize seu perfil e horários</p>
      </div>
      <ConfigForm initialData={user!} />
      <HorariosForm workingHours={workingHours} />
      <DatasBlockeadasForm initialDates={blockedDates.map(d => ({ id: d.id, date: d.date.toISOString().split("T")[0], reason: d.reason }))} />
    </div>
  );
}
