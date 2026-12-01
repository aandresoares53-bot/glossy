export const dynamic = 'force-dynamic'

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ConfigForm from "./ConfigForm";
import HorariosForm from "./HorariosForm";

export default async function ConfiguracoesPage() {
  const session = await auth();
  const userId = session!.user!.id!;

  const [user, workingHours] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, studioName: true, phone: true, bio: true, address: true, slug: true },
    }),
    prisma.workingHours.findMany({
      where: { userId },
      orderBy: { dayOfWeek: "asc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-[#2D2A2B]">Configurações</h1>
        <p className="text-[#9B8A8F] mt-1">Personalize seu perfil e horários</p>
      </div>

      <ConfigForm initialData={user!} />
      <HorariosForm workingHours={workingHours} />
    </div>
  );
}
