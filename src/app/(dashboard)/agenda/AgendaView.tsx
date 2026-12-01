"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatCurrency } from "@/lib/utils";
import { Check, X, CheckCircle2, MessageCircle } from "lucide-react";

type Appointment = {
  id: string;
  clientName: string;
  clientPhone: string;
  startTime: string;
  endTime: string;
  date: string | Date;
  status: string;
  price: number;
  service: { name: string };
};

const STATUS_LABELS: Record<string, string> = {
  PENDING: "Pendente",
  CONFIRMED: "Confirmado",
  COMPLETED: "Concluído",
  CANCELLED: "Cancelado",
};

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-yellow-50 text-yellow-700 border-yellow-200",
  CONFIRMED: "bg-green-50 text-green-700 border-green-200",
  COMPLETED: "bg-blue-50 text-blue-700 border-blue-200",
  CANCELLED: "bg-red-50 text-red-700 border-red-200",
};

export default function AgendaView({ appointments }: { appointments: Appointment[] }) {
  const router = useRouter();
  const [view, setView] = useState<"list" | "today">("today");

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const filtered = view === "today"
    ? appointments.filter((a) => {
        const d = new Date(a.date);
        d.setHours(0, 0, 0, 0);
        return d.getTime() === today.getTime();
      })
    : appointments.filter((a) => new Date(a.date) >= today);

  async function updateStatus(id: string, status: string) {
    await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    router.refresh();
  }

  const grouped = filtered.reduce((acc, apt) => {
    const dateKey = new Date(apt.date).toLocaleDateString("pt-BR", {
      weekday: "long", day: "numeric", month: "long",
    });
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(apt);
    return acc;
  }, {} as Record<string, Appointment[]>);

  return (
    <div>
      <div className="flex gap-2 mb-6">
        {(["today", "list"] as const).map((v) => (
          <button key={v} onClick={() => setView(v)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              view === v ? "bg-[#C97B8E] text-white" : "bg-white text-[#9B8A8F] border border-[#F3E5E8]"
            }`}>
            {v === "today" ? "Hoje" : "Próximos"}
          </button>
        ))}
      </div>

      {Object.keys(grouped).length === 0 ? (
        <div className="card-glossy p-12 text-center">
          <p className="text-[#9B8A8F]">Nenhum agendamento {view === "today" ? "hoje" : "nos próximos dias"}.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([date, apts]) => (
            <div key={date}>
              <h3 className="text-sm font-semibold text-[#9B8A8F] mb-3 capitalize">{date}</h3>
              <div className="space-y-3">
                {apts.map((apt) => (
                  <div key={apt.id} className="card-glossy p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="font-semibold text-[#2D2A2B]">{apt.clientName}</p>
                        <p className="text-xs text-[#9B8A8F]">{apt.service.name}</p>
                        <p className="text-xs text-[#9B8A8F] mt-1">{apt.startTime} – {apt.endTime}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-[#C97B8E]">{formatCurrency(apt.price)}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full border mt-1 inline-block ${STATUS_STYLES[apt.status]}`}>
                          {STATUS_LABELS[apt.status]}
                        </span>
                      </div>
                    </div>
                    {apt.status !== "COMPLETED" && apt.status !== "CANCELLED" && (
                      <div className="flex gap-2">
                        {apt.status === "PENDING" && (
                          <button onClick={() => updateStatus(apt.id, "CONFIRMED")}
                            className="flex-1 flex items-center justify-center gap-1 py-2 text-xs font-medium text-green-700 bg-green-50 rounded-xl hover:bg-green-100 transition-colors">
                            <Check size={14} /> Confirmar
                          </button>
                        )}
                        <button onClick={() => updateStatus(apt.id, "COMPLETED")}
                          className="flex-1 flex items-center justify-center gap-1 py-2 text-xs font-medium text-blue-700 bg-blue-50 rounded-xl hover:bg-blue-100 transition-colors">
                          <CheckCircle2 size={14} /> Concluir
                        </button>
                        <button onClick={() => updateStatus(apt.id, "CANCELLED")}
                          className="flex-1 flex items-center justify-center gap-1 py-2 text-xs font-medium text-red-700 bg-red-50 rounded-xl hover:bg-red-100 transition-colors">
                          <X size={14} /> Cancelar
                        </button>
                        <a href={`https://wa.me/55${apt.clientPhone}`} target="_blank" rel="noopener noreferrer"
                          className="flex items-center justify-center gap-1 py-2 px-3 text-xs font-medium text-[#9B8A8F] bg-[#F7F0F2] rounded-xl hover:bg-[#F3E5E8] transition-colors">
                          <MessageCircle size={14} />
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
