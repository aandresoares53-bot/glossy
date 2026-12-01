export const dynamic = 'force-dynamic'

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import { Calendar, Users, TrendingUp, Link as LinkIcon, Copy } from "lucide-react";
import CopyLinkButton from "@/components/shared/CopyLinkButton";

export default async function DashboardPage() {
  const session = await auth();
  const userId = session!.user!.id!;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59);

  const [todayAppointments, monthAppointments, totalClients, user] = await Promise.all([
    prisma.appointment.findMany({
      where: { userId, date: { gte: today, lt: tomorrow }, status: { not: "CANCELLED" } },
      include: { service: true },
      orderBy: { startTime: "asc" },
    }),
    prisma.appointment.findMany({
      where: { userId, date: { gte: startOfMonth, lte: endOfMonth }, status: { not: "CANCELLED" } },
    }),
    prisma.client.count({ where: { userId } }),
    prisma.user.findUnique({ where: { id: userId }, select: { slug: true, studioName: true, name: true } }),
  ]);

  const monthRevenue = monthAppointments.reduce((acc, a) => acc + a.price, 0);
  const confirmedToday = todayAppointments.filter((a) => a.status === "CONFIRMED" || a.status === "PENDING").length;

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const bookingLink = `${appUrl}/agenda/${user?.slug}`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-[#2D2A2B]">
          Olá, {user?.studioName || user?.name} ✨
        </h1>
        <p className="text-[#9B8A8F] mt-1">Aqui está o resumo do seu dia</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card-glossy p-5">
          <div className="flex items-center gap-2 text-[#9B8A8F] text-xs mb-2">
            <Calendar size={14} />
            Hoje
          </div>
          <p className="font-display text-3xl text-[#2D2A2B]">{confirmedToday}</p>
          <p className="text-xs text-[#9B8A8F] mt-1">agendamento{confirmedToday !== 1 ? "s" : ""}</p>
        </div>

        <div className="card-glossy p-5">
          <div className="flex items-center gap-2 text-[#9B8A8F] text-xs mb-2">
            <TrendingUp size={14} />
            Este mês
          </div>
          <p className="font-display text-2xl text-[#2D2A2B]">{formatCurrency(monthRevenue)}</p>
          <p className="text-xs text-[#9B8A8F] mt-1">previsto</p>
        </div>

        <div className="card-glossy p-5">
          <div className="flex items-center gap-2 text-[#9B8A8F] text-xs mb-2">
            <Users size={14} />
            Clientes
          </div>
          <p className="font-display text-3xl text-[#2D2A2B]">{totalClients}</p>
          <p className="text-xs text-[#9B8A8F] mt-1">cadastradas</p>
        </div>

        <div className="card-glossy p-5">
          <div className="flex items-center gap-2 text-[#9B8A8F] text-xs mb-2">
            <Calendar size={14} />
            No mês
          </div>
          <p className="font-display text-3xl text-[#2D2A2B]">{monthAppointments.length}</p>
          <p className="text-xs text-[#9B8A8F] mt-1">agendamentos</p>
        </div>
      </div>

      {/* Booking link */}
      <div className="card-glossy p-5">
        <div className="flex items-center gap-2 mb-3">
          <LinkIcon size={16} className="text-[#C97B8E]" />
          <h2 className="font-semibold text-[#2D2A2B]">Seu link de agendamento</h2>
        </div>
        <p className="text-xs text-[#9B8A8F] mb-3">Compartilhe no Instagram e WhatsApp</p>
        <div className="flex gap-2">
          <div className="flex-1 bg-[#F7F0F2] rounded-xl px-4 py-3 text-sm text-[#2D2A2B] truncate border border-[#EDD8DC]">
            {bookingLink}
          </div>
          <CopyLinkButton link={bookingLink} />
        </div>
      </div>

      {/* Today's appointments */}
      <div className="card-glossy p-5">
        <h2 className="font-semibold text-[#2D2A2B] mb-4 flex items-center gap-2">
          <Calendar size={16} className="text-[#C97B8E]" />
          Agenda de hoje
        </h2>
        {todayAppointments.length === 0 ? (
          <p className="text-[#9B8A8F] text-sm text-center py-6">Nenhum agendamento para hoje.</p>
        ) : (
          <div className="space-y-3">
            {todayAppointments.map((apt) => (
              <div key={apt.id} className="flex items-center gap-4 p-3 rounded-xl bg-[#FDF8F6] border border-[#F3E5E8]">
                <div className="text-center min-w-[52px]">
                  <p className="text-sm font-bold text-[#C97B8E]">{apt.startTime}</p>
                  <p className="text-xs text-[#9B8A8F]">{apt.endTime}</p>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-[#2D2A2B]">{apt.clientName}</p>
                  <p className="text-xs text-[#9B8A8F]">{apt.service.name}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-[#2D2A2B]">{formatCurrency(apt.price)}</p>
                  <StatusBadge status={apt.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PENDING: "bg-yellow-50 text-yellow-700",
    CONFIRMED: "bg-green-50 text-green-700",
    COMPLETED: "bg-blue-50 text-blue-700",
    CANCELLED: "bg-red-50 text-red-700",
  };
  const labels: Record<string, string> = {
    PENDING: "Pendente",
    CONFIRMED: "Confirmado",
    COMPLETED: "Concluído",
    CANCELLED: "Cancelado",
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${styles[status] || ""}`}>
      {labels[status] || status}
    </span>
  );
}
