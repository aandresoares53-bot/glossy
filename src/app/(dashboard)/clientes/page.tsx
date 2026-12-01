export const dynamic = 'force-dynamic'

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPhone } from "@/lib/utils";
import { Users, MessageCircle, Calendar } from "lucide-react";

export default async function ClientesPage() {
  const session = await auth();
  const userId = session!.user!.id!;

  const clients = await prisma.client.findMany({
    where: { userId },
    include: {
      _count: { select: { appointments: { where: { status: "COMPLETED" } } } },
      appointments: {
        where: { status: "COMPLETED" },
        orderBy: { date: "desc" },
        take: 1,
        include: { service: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-[#2D2A2B]">Clientes</h1>
        <p className="text-[#9B8A8F] mt-1">{clients.length} cliente{clients.length !== 1 ? "s" : ""} cadastrada{clients.length !== 1 ? "s" : ""}</p>
      </div>

      {clients.length === 0 ? (
        <div className="card-glossy p-12 text-center">
          <Users size={32} className="text-[#EDD8DC] mx-auto mb-3" />
          <p className="text-[#9B8A8F]">Suas clientes aparecerão aqui depois do primeiro agendamento.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {clients.map((client) => (
            <div key={client.id} className="card-glossy p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-[#F9EEF1] flex items-center justify-center shrink-0">
                <span className="font-semibold text-[#C97B8E]">{client.name.charAt(0).toUpperCase()}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-[#2D2A2B] truncate">{client.name}</p>
                <p className="text-xs text-[#9B8A8F]">{formatPhone(client.phone)}</p>
                {client.appointments[0] && (
                  <p className="text-xs text-[#9B8A8F] flex items-center gap-1 mt-0.5">
                    <Calendar size={10} />
                    Último: {client.appointments[0].service.name} · {new Date(client.appointments[0].date).toLocaleDateString("pt-BR")}
                  </p>
                )}
              </div>
              <div className="text-right shrink-0">
                <p className="text-sm font-semibold text-[#C97B8E]">{client._count.appointments}</p>
                <p className="text-xs text-[#9B8A8F]">atend.</p>
              </div>
              <a href={`https://wa.me/55${client.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer"
                className="text-[#9B8A8F] hover:text-[#C97B8E] transition-colors">
                <MessageCircle size={18} />
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
