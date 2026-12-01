export const dynamic = 'force-dynamic'

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import ServicoForm from "./ServicoForm";
import ServicoCard from "./ServicoCard";

export default async function ServicosPage() {
  const session = await auth();
  const userId = session!.user!.id!;

  const services = await prisma.service.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl text-[#2D2A2B]">Serviços</h1>
          <p className="text-[#9B8A8F] mt-1">Gerencie seus serviços e preços</p>
        </div>
        <ServicoForm />
      </div>

      {services.length === 0 ? (
        <div className="card-glossy p-12 text-center">
          <p className="text-[#9B8A8F] mb-4">Você ainda não cadastrou nenhum serviço.</p>
          <ServicoForm label="Cadastrar primeiro serviço" />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {services.map((service) => (
            <ServicoCard key={service.id} service={service} />
          ))}
        </div>
      )}
    </div>
  );
}
