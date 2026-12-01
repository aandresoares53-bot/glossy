"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatCurrency } from "@/lib/utils";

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

const STATUS_MAP: Record<string, { bg: string; color: string; label: string }> = {
  PENDING:   { bg: "#FFFBEB", color: "#B45309", label: "Pendente" },
  CONFIRMED: { bg: "#F0FDF4", color: "#15803D", label: "Confirmado" },
  COMPLETED: { bg: "#EFF6FF", color: "#1D4ED8", label: "Concluído" },
  CANCELLED: { bg: "#FEF2F2", color: "#B91C1C", label: "Cancelado" },
};

export default function AgendaView({ appointments }: { appointments: Appointment[] }) {
  const router = useRouter();
  const [view, setView] = useState<"today" | "list">("today");

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const filtered = view === "today"
    ? appointments.filter((a) => { const d = new Date(a.date); d.setHours(0,0,0,0); return d.getTime() === today.getTime(); })
    : appointments.filter((a) => new Date(a.date) >= today);

  async function updateStatus(id: string, status: string) {
    await fetch(`/api/appointments/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    router.refresh();
  }

  const grouped = filtered.reduce((acc, apt) => {
    const key = new Date(apt.date).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
    if (!acc[key]) acc[key] = [];
    acc[key].push(apt);
    return acc;
  }, {} as Record<string, Appointment[]>);

  const tabBtn = (v: "today" | "list", label: string) => ({
    padding: "9px 20px", borderRadius: 12, fontSize: "0.85rem", fontWeight: 600,
    border: view === v ? "none" : "1px solid #EDD8DC",
    background: view === v ? "linear-gradient(135deg, #C97B8E, #A85E72)" : "white",
    color: view === v ? "white" : "#9B8A8F",
    cursor: "pointer", fontFamily: "inherit",
    boxShadow: view === v ? "0 4px 14px rgba(201,123,142,0.3)" : "none",
    transition: "all 0.15s",
  } as React.CSSProperties);

  return (
    <div>
      {/* Tab selector */}
      <div style={{ display: "flex", gap: 10, marginBottom: 24 }}>
        <button onClick={() => setView("today")} style={tabBtn("today", "Hoje")}>📅 Hoje</button>
        <button onClick={() => setView("list")} style={tabBtn("list", "Próximos")}>🗓 Próximos</button>
      </div>

      {Object.keys(grouped).length === 0 ? (
        <div style={{ background: "white", borderRadius: 20, padding: "48px 20px", textAlign: "center", border: "1px solid #F0E0E5", boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🌸</div>
          <p style={{ color: "#9B8A8F", fontSize: "0.875rem" }}>
            Nenhum agendamento {view === "today" ? "hoje" : "nos próximos dias"}.
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {Object.entries(grouped).map(([date, apts]) => (
            <div key={date}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                <div style={{ height: 1, flex: 1, background: "#F0E0E5" }} />
                <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "#9B8A8F", textTransform: "capitalize", whiteSpace: "nowrap" }}>{date}</span>
                <div style={{ height: 1, flex: 1, background: "#F0E0E5" }} />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {apts.map((apt) => {
                  const st = STATUS_MAP[apt.status] || { bg: "#F3F4F6", color: "#6B7280", label: apt.status };
                  return (
                    <div key={apt.id} style={{ background: "white", borderRadius: 20, padding: "16px 18px", border: "1px solid #F0E0E5", boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                        {/* Left: client info */}
                        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                          <div style={{ width: 42, height: 42, borderRadius: "50%", background: "linear-gradient(135deg, #FEF0F3, #F9E8EC)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: "#C97B8E", fontSize: "1rem", border: "1px solid #EDD8DC", flexShrink: 0 }}>
                            {apt.clientName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.95rem" }}>{apt.clientName}</div>
                            <div style={{ fontSize: "0.78rem", color: "#9B8A8F", marginTop: 2 }}>{apt.service.name}</div>
                            <div style={{ fontSize: "0.75rem", color: "#C0AEB3", marginTop: 2 }}>⏰ {apt.startTime} – {apt.endTime}</div>
                          </div>
                        </div>
                        {/* Right: price + status */}
                        <div style={{ textAlign: "right" }}>
                          <div style={{ fontWeight: 700, color: "#C97B8E", fontSize: "1rem" }}>{formatCurrency(apt.price)}</div>
                          <span style={{ display: "inline-block", marginTop: 4, fontSize: "0.68rem", fontWeight: 600, padding: "2px 10px", borderRadius: 100, background: st.bg, color: st.color }}>
                            {st.label}
                          </span>
                        </div>
                      </div>

                      {apt.status !== "COMPLETED" && apt.status !== "CANCELLED" && (
                        <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                          {apt.status === "PENDING" && (
                            <button onClick={() => updateStatus(apt.id, "CONFIRMED")} style={{ flex: 1, padding: "8px", borderRadius: 10, border: "none", background: "#F0FDF4", color: "#15803D", fontSize: "0.78rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                              ✓ Confirmar
                            </button>
                          )}
                          <button onClick={() => updateStatus(apt.id, "COMPLETED")} style={{ flex: 1, padding: "8px", borderRadius: 10, border: "none", background: "#EFF6FF", color: "#1D4ED8", fontSize: "0.78rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                            ✔ Concluir
                          </button>
                          <button onClick={() => updateStatus(apt.id, "CANCELLED")} style={{ flex: 1, padding: "8px", borderRadius: 10, border: "none", background: "#FEF2F2", color: "#B91C1C", fontSize: "0.78rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                            ✕ Cancelar
                          </button>
                          <a href={`https://wa.me/55${apt.clientPhone.replace(/\D/g,"")}`} target="_blank" rel="noopener noreferrer"
                            style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "8px 12px", borderRadius: 10, background: "#F0FDF4", color: "#15803D", textDecoration: "none", fontSize: "0.9rem" }}>
                            💬
                          </a>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
