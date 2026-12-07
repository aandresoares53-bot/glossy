"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { formatCurrency } from "@/lib/utils";

type Appointment = {
  id: string; userId: string; serviceId: string; clientName: string; clientPhone: string;
  startTime: string; endTime: string; date: string | Date;
  status: string; price: number; service: { name: string };
};
type Service = { id: string; name: string; price: number; duration: number };

const STATUS_MAP: Record<string, { bg: string; color: string; label: string }> = {
  PENDING:   { bg: "#FFFBEB", color: "#B45309", label: "Pendente" },
  CONFIRMED: { bg: "#F0FDF4", color: "#15803D", label: "Confirmado" },
  COMPLETED: { bg: "#EFF6FF", color: "#1D4ED8", label: "Concluído" },
  CANCELLED: { bg: "#FEF2F2", color: "#B91C1C", label: "Cancelado" },
};

const emptyForm = { clientName: "", clientPhone: "", clientNotes: "", serviceId: "", date: "", startTime: "09:00" };

export default function AgendaView({ appointments, services }: { appointments: Appointment[]; services: Service[] }) {
  const router = useRouter();
  const [view, setView] = useState<"today" | "list" | "calendar">("today");
  const [calMonth, setCalMonth] = useState(() => { const d = new Date(); d.setDate(1); d.setHours(0,0,0,0); return d; });
  const [calSelected, setCalSelected] = useState<string | null>(null);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [focused, setFocused] = useState<string | null>(null);
  const [reviewBanner, setReviewBanner] = useState<{ id: string; token: string } | null>(null);
  const [confirmedNotify, setConfirmedNotify] = useState<{ clientName: string; clientPhone: string; serviceName: string; dateStr: string; startTime: string } | null>(null);
  const [cancelledNotify, setCancelledNotify] = useState<{ clientName: string; clientPhone: string; serviceName: string; dateStr: string; startTime: string } | null>(null);
  const [completedNotify, setCompletedNotify] = useState<{ clientName: string; clientPhone: string; serviceName: string; dateStr: string; startTime: string; price: number; reviewToken?: string; appointmentId?: string } | null>(null);
  const [rescheduling, setRescheduling] = useState<Appointment | null>(null);
  const [rescheduleForm, setRescheduleForm] = useState({ date: "", startTime: "" });
  const [rescheduleLoading, setRescheduleLoading] = useState(false);
  const [rescheduleError, setRescheduleError] = useState("");
  const [rescheduleSlots, setRescheduleSlots] = useState<string[]>([]);
  const [rescheduleLoadingSlots, setRescheduleLoadingSlots] = useState(false);
  const [rescheduledNotify, setRescheduledNotify] = useState<{ clientName: string; clientPhone: string; serviceName: string; dateStr: string; startTime: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [localAppointments, setLocalAppointments] = useState(appointments);

  useEffect(() => { setLocalAppointments(appointments); }, [appointments]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const filtered = view === "today"
    ? localAppointments.filter((a) => { const d = new Date(a.date); d.setHours(0,0,0,0); return d.getTime() === today.getTime(); })
    : localAppointments.filter((a) => new Date(a.date) >= today);

  async function handleDeleteAppointment(apt: Appointment) {
    if (!confirm(`Excluir o agendamento de "${apt.clientName}"? Esta ação não pode ser desfeita.`)) return;
    await fetch(`/api/appointments/${apt.id}`, { method: "DELETE" });
    setLocalAppointments(prev => prev.filter(a => a.id !== apt.id));
  }

  function handleConfirm(apt: Appointment) {
    const d = new Date(apt.date);
    const dateStr = d.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
    setConfirmedNotify({ clientName: apt.clientName, clientPhone: apt.clientPhone, serviceName: apt.service.name, dateStr, startTime: apt.startTime });
    setLocalAppointments(prev => prev.map(a => a.id === apt.id ? { ...a, status: "CONFIRMED" } : a));
    fetch(`/api/appointments/${apt.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "CONFIRMED" }) })
      .catch(console.error);
  }

  function handleComplete(apt: Appointment) {
    // Show WhatsApp banner immediately (synchronous — before any async call)
    const d = new Date(apt.date);
    const dateStr = d.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
    setCompletedNotify({ clientName: apt.clientName, clientPhone: apt.clientPhone, serviceName: apt.service.name, dateStr, startTime: apt.startTime, price: apt.price, reviewToken: undefined, appointmentId: apt.id });
    // Optimistic UI update
    setLocalAppointments(prev => prev.map(a => a.id === apt.id ? { ...a, status: "COMPLETED" } : a));
    // API call in background — update review token when available
    fetch(`/api/appointments/${apt.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "COMPLETED" }) })
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data?.reviewToken) {
          setCompletedNotify(prev => prev ? { ...prev, reviewToken: data.reviewToken } : prev);
        }
      })
      .catch(console.error);
  }

  async function updateStatus(id: string, status: string, apt?: Appointment) {
    // Optimistic update — reflect change immediately
    setLocalAppointments(prev => prev.map(a => a.id === id ? { ...a, status } : a));

    const res = await fetch(`/api/appointments/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    if (!res.ok) {
      // Revert on failure
      setLocalAppointments(prev => prev.map(a => a.id === id ? { ...a, status: apt?.status ?? a.status } : a));
      return;
    }
    if (status === "CANCELLED" && apt) {
      const d = new Date(apt.date);
      const dateStr = d.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
      setCancelledNotify({ clientName: apt.clientName, clientPhone: apt.clientPhone, serviceName: apt.service.name, dateStr, startTime: apt.startTime });
    }
    router.refresh();
  }

  async function handleNew(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError("");
    const res = await fetch("/api/appointments/manual", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    if (!res.ok) { const d = await res.json(); setError(d.error || "Erro ao criar agendamento."); setLoading(false); return; }
    setModal(false); setForm(emptyForm); setLoading(false);
    router.refresh();
  }

  async function fetchRescheduleSlots(apt: Appointment, date: string) {
    if (!date) { setRescheduleSlots([]); return; }
    setRescheduleLoadingSlots(true);
    // derive serviceId from appointment — need it in the type; fall back to available-times with appointmentId exclusion via query
    const res = await fetch(`/api/appointments/available-times?userId=${apt.userId ?? ""}&serviceId=${(apt as unknown as { serviceId: string }).serviceId ?? ""}&date=${date}&excludeId=${apt.id}`);
    const data = await res.json();
    setRescheduleSlots(data.times || []);
    setRescheduleLoadingSlots(false);
  }

  async function handleReschedule(e: React.FormEvent) {
    e.preventDefault();
    if (!rescheduling || !rescheduleForm.date || !rescheduleForm.startTime) return;
    setRescheduleError("");
    setRescheduleLoading(true);
    // Calculate endTime based on service duration (approximation: use existing gap)
    const [sh, sm] = rescheduleForm.startTime.split(":").map(Number);
    const [oh, om] = rescheduling.startTime.split(":").map(Number);
    const [eh, em] = rescheduling.endTime.split(":").map(Number);
    const durationMin = (eh * 60 + em) - (oh * 60 + om);
    const endMin = sh * 60 + sm + durationMin;
    const endTime = `${String(Math.floor(endMin / 60)).padStart(2, "0")}:${String(endMin % 60).padStart(2, "0")}`;

    const res = await fetch(`/api/appointments/${rescheduling.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: new Date(rescheduleForm.date + "T12:00:00").toISOString(), startTime: rescheduleForm.startTime, endTime }),
    });
    setRescheduleLoading(false);
    if (res.ok) {
      const d = new Date(rescheduleForm.date + "T12:00:00");
      const dateStr = d.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
      setRescheduledNotify({ clientName: rescheduling.clientName, clientPhone: rescheduling.clientPhone, serviceName: rescheduling.service.name, dateStr, startTime: rescheduleForm.startTime });
      setRescheduling(null);
      setRescheduleForm({ date: "", startTime: "" });
      setRescheduleSlots([]);
      router.refresh();
    } else {
      const data = await res.json();
      setRescheduleError(data.error || "Erro ao reagendar.");
    }
  }

  const grouped = filtered.reduce((acc, apt) => {
    const key = new Date(apt.date).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
    if (!acc[key]) acc[key] = [];
    acc[key].push(apt);
    return acc;
  }, {} as Record<string, Appointment[]>);

  const inp = (f: string): React.CSSProperties => ({
    width: "100%", background: "#FBF5F7", borderRadius: 12, padding: "10px 13px",
    fontSize: "0.875rem", color: "#2D2A2B", fontFamily: "inherit", outline: "none",
    border: focused === f ? "1.5px solid #C97B8E" : "1.5px solid #EDD8DC",
    boxShadow: focused === f ? "0 0 0 3px rgba(201,123,142,0.12)" : "none",
    transition: "all 0.2s", boxSizing: "border-box",
  });
  const fp = (f: string) => ({ onFocus: () => setFocused(f), onBlur: () => setFocused(null) });
  const lbl: React.CSSProperties = { display: "block", fontSize: "0.72rem", fontWeight: 700, color: "#7A6870", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 5 };

  const selectedService = services.find(s => s.id === form.serviceId);

  const tabBtn = (v: "today" | "list" | "calendar") => ({
    padding: "9px 20px", borderRadius: 12, fontSize: "0.85rem", fontWeight: 600,
    border: view === v ? "none" : "1px solid #EDD8DC",
    background: view === v ? "linear-gradient(135deg, #C97B8E, #A85E72)" : "white",
    color: view === v ? "white" : "#9B8A8F", cursor: "pointer", fontFamily: "inherit",
    boxShadow: view === v ? "0 4px 14px rgba(201,123,142,0.3)" : "none",
  } as React.CSSProperties);

  return (
    <div>
      {/* Controls row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 10 }}>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={() => setView("today")} style={tabBtn("today")}>📅 Hoje</button>
          <button onClick={() => setView("list")} style={tabBtn("list")}>🗓 Próximos</button>
          <button onClick={() => setView("calendar")} style={tabBtn("calendar")}>📆 Calendário</button>
        </div>
        <button onClick={() => { setForm(emptyForm); setError(""); setModal(true); }} style={{ background: "linear-gradient(135deg, #C97B8E, #A85E72)", color: "white", fontWeight: 700, fontSize: "0.85rem", padding: "10px 18px", borderRadius: 14, border: "none", cursor: "pointer", fontFamily: "inherit", boxShadow: "0 4px 14px rgba(201,123,142,0.3)" }}>
          + Novo agendamento
        </button>
      </div>

      {/* ── CALENDAR VIEW ── */}
      {view === "calendar" && (() => {
        const WEEKDAYS_SHORT = ["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"];
        const MONTHS_PT = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
        const year = calMonth.getFullYear();
        const month = calMonth.getMonth();
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const cells: (number | null)[] = [...Array(firstDay).fill(null), ...Array.from({length: daysInMonth}, (_,i) => i+1)];
        while (cells.length % 7 !== 0) cells.push(null);

        const aptsByDay: Record<string, Appointment[]> = {};
        localAppointments.forEach(a => {
          const key = new Date(a.date).toISOString().split("T")[0];
          if (!aptsByDay[key]) aptsByDay[key] = [];
          aptsByDay[key].push(a);
        });

        const statusDot: Record<string, string> = { CONFIRMED:"#15803D", PENDING:"#B45309", COMPLETED:"#1D4ED8", CANCELLED:"#B91C1C" };
        const todayStr = today.toISOString().split("T")[0];

        const selectedApts = calSelected ? (aptsByDay[calSelected] || []) : [];

        return (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Month nav */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "white", borderRadius: 16, padding: "12px 16px", border: "1px solid #F0E0E5" }}>
              <button onClick={() => { const d = new Date(calMonth); d.setMonth(d.getMonth()-1); setCalMonth(d); setCalSelected(null); }} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "1.2rem", color: "#9B8A8F", padding: "0 8px" }}>‹</button>
              <span style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, color: "#2D2A2B", fontSize: "1rem" }}>{MONTHS_PT[month]} {year}</span>
              <button onClick={() => { const d = new Date(calMonth); d.setMonth(d.getMonth()+1); setCalMonth(d); setCalSelected(null); }} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "1.2rem", color: "#9B8A8F", padding: "0 8px" }}>›</button>
            </div>

            {/* Grid */}
            <div style={{ background: "white", borderRadius: 20, border: "1px solid #F0E0E5", overflow: "hidden" }}>
              {/* Weekday headers */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", borderBottom: "1px solid #F0E0E5" }}>
                {WEEKDAYS_SHORT.map(d => (
                  <div key={d} style={{ textAlign: "center", padding: "10px 0", fontSize: "0.72rem", fontWeight: 700, color: "#9B8A8F", textTransform: "uppercase" }}>{d}</div>
                ))}
              </div>
              {/* Day cells */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)" }}>
                {cells.map((day, i) => {
                  if (!day) return <div key={i} style={{ minHeight: 64, background: "#FAFAFA", borderRight: "1px solid #F9F0F2", borderBottom: "1px solid #F9F0F2" }} />;
                  const dateStr = `${year}-${String(month+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
                  const dayApts = aptsByDay[dateStr] || [];
                  const isToday = dateStr === todayStr;
                  const isSelected = dateStr === calSelected;
                  const isPast = new Date(dateStr) < today;
                  return (
                    <div key={i} onClick={() => setCalSelected(isSelected ? null : dateStr)}
                      style={{ minHeight: 64, padding: "6px", borderRight: "1px solid #F9F0F2", borderBottom: "1px solid #F9F0F2", cursor: dayApts.length > 0 || !isPast ? "pointer" : "default",
                        background: isSelected ? "#FEF0F3" : isToday ? "#FFF5F7" : isPast ? "#FAFAFA" : "white" }}>
                      <div style={{ fontSize: "0.78rem", fontWeight: isToday ? 700 : 500, color: isToday ? "#C97B8E" : isPast ? "#C0AEB3" : "#2D2A2B",
                        width: 24, height: 24, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                        background: isToday ? "#FEF0F3" : "transparent", border: isToday ? "1.5px solid #C97B8E" : "none" }}>
                        {day}
                      </div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 2, marginTop: 4 }}>
                        {dayApts.slice(0,4).map((a,j) => (
                          <div key={j} style={{ width: 7, height: 7, borderRadius: "50%", background: statusDot[a.status] || "#9B8A8F" }} />
                        ))}
                        {dayApts.length > 4 && <div style={{ fontSize: "0.6rem", color: "#9B8A8F" }}>+{dayApts.length-4}</div>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Legend */}
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              {[["#15803D","Confirmado"],["#B45309","Pendente"],["#1D4ED8","Concluído"],["#B91C1C","Cancelado"]].map(([color,label]) => (
                <div key={label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: color }} />
                  <span style={{ fontSize: "0.72rem", color: "#9B8A8F" }}>{label}</span>
                </div>
              ))}
            </div>

            {/* Selected day appointments */}
            {calSelected && (
              <div>
                <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "#7A6870", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 10 }}>
                  {new Date(calSelected + "T12:00:00").toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}
                </div>
                {selectedApts.length === 0 ? (
                  <div style={{ background: "white", borderRadius: 16, padding: "24px", textAlign: "center", border: "1px solid #F0E0E5", color: "#9B8A8F", fontSize: "0.875rem" }}>Nenhum agendamento neste dia</div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {selectedApts.map(apt => {
                      const st = STATUS_MAP[apt.status] || { bg: "#F3F4F6", color: "#6B7280", label: apt.status };
                      return (
                        <div key={apt.id} style={{ background: "white", borderRadius: 16, padding: "14px 16px", border: "1px solid #F0E0E5", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                            <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg, #FEF0F3, #F9E8EC)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: "#C97B8E", fontSize: "0.9rem", border: "1px solid #EDD8DC", flexShrink: 0 }}>
                              {apt.clientName.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.9rem" }}>{apt.clientName}</div>
                              <div style={{ fontSize: "0.75rem", color: "#9B8A8F" }}>{apt.service.name} · {apt.startTime}–{apt.endTime}</div>
                            </div>
                          </div>
                          <div style={{ textAlign: "right" }}>
                            <div style={{ fontWeight: 700, color: "#C97B8E", fontSize: "0.95rem" }}>R$ {apt.price.toFixed(2).replace(".",",")}</div>
                            <span style={{ fontSize: "0.68rem", fontWeight: 600, padding: "2px 8px", borderRadius: 100, background: st.bg, color: st.color }}>{st.label}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })()}

      {view !== "calendar" && Object.keys(grouped).length === 0 ? (
        <div style={{ background: "white", borderRadius: 20, padding: "48px 20px", textAlign: "center", border: "1px solid #F0E0E5", boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🌸</div>
          <p style={{ color: "#9B8A8F", fontSize: "0.875rem" }}>Nenhum agendamento {view === "today" ? "hoje" : "nos próximos dias"}.</p>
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
                        <div style={{ textAlign: "right" }}>
                          <div style={{ fontWeight: 700, color: "#C97B8E", fontSize: "1rem" }}>{formatCurrency(apt.price)}</div>
                          <span style={{ display: "inline-block", marginTop: 4, fontSize: "0.68rem", fontWeight: 600, padding: "2px 10px", borderRadius: 100, background: st.bg, color: st.color }}>{st.label}</span>
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 8 }}>
                        {apt.status !== "COMPLETED" && apt.status !== "CANCELLED" && (<>
                          {apt.status === "PENDING" && (
                            <button onClick={() => handleConfirm(apt)} style={{ flex: 1, padding: "8px", borderRadius: 10, border: "none", background: "linear-gradient(135deg, #15803D, #166534)", color: "white", fontSize: "0.78rem", fontWeight: 700, cursor: "pointer", fontFamily: "inherit", boxShadow: "0 2px 8px rgba(21,128,61,0.3)" }}>✅ Confirmar pagamento</button>
                          )}
                          <button onClick={() => { setRescheduling(apt); setRescheduleForm({ date: "", startTime: apt.startTime }); }} style={{ flex: 1, padding: "8px", borderRadius: 10, border: "none", background: "#FFF7ED", color: "#C2410C", fontSize: "0.78rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>📅 Reagendar</button>
                          <button onClick={() => handleComplete(apt)} style={{ flex: 1, padding: "8px", borderRadius: 10, border: "none", background: "#EFF6FF", color: "#1D4ED8", fontSize: "0.78rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>✔ Concluir</button>
                          <button onClick={() => updateStatus(apt.id, "CANCELLED", apt)} style={{ flex: 1, padding: "8px", borderRadius: 10, border: "none", background: "#FEF2F2", color: "#B91C1C", fontSize: "0.78rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>✕ Cancelar</button>
                          <a href={`https://wa.me/55${apt.clientPhone.replace(/\D/g,"")}?text=${encodeURIComponent(`Olá ${apt.clientName}! 💅 Lembrando do seu agendamento:\n\n✂️ ${apt.service.name}\n📅 ${new Date(apt.date).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}\n⏰ ${apt.startTime}\n\nQualquer dúvida, estou à disposição! 🌸`)}`} target="_blank" rel="noopener noreferrer" style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "8px 12px", borderRadius: 10, background: "#F0FDF4", color: "#15803D", textDecoration: "none", fontSize: "0.9rem" }} title="Enviar lembrete">📲</a>
                        </>)}
                        {(apt.status === "COMPLETED" || apt.status === "CANCELLED") && (
                          <button onClick={() => handleDeleteAppointment(apt)} style={{ padding: "8px 14px", borderRadius: 10, border: "none", background: "#FEF2F2", color: "#B91C1C", fontSize: "0.78rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>🗑 Excluir</button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── BANNER: Enviar confirmação de atendimento concluído ── */}
      {completedNotify && (
        <div style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", zIndex: 80, background: "white", borderRadius: 20, padding: "16px 20px", border: "2px solid #25D366", boxShadow: "0 8px 32px rgba(37,211,102,0.2)", maxWidth: 460, width: "90%", display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.9rem" }}>✅ Atendimento concluído!</div>
              <div style={{ color: "#9B8A8F", fontSize: "0.78rem", marginTop: 3 }}>Enviar confirmação para {completedNotify.clientName}?</div>
            </div>
            <button onClick={() => { setCompletedNotify(null); router.refresh(); }} style={{ background: "none", border: "none", cursor: "pointer", color: "#9B8A8F", fontSize: 18, lineHeight: 1, padding: 0 }}>✕</button>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <a
              href={`https://wa.me/55${completedNotify.clientPhone.replace(/\D/g, "")}?text=${encodeURIComponent(`Olá ${completedNotify.clientName}! 💅\n\nSeu atendimento foi concluído com sucesso!\n\n✨ *${completedNotify.serviceName}*\n📅 ${completedNotify.dateStr.charAt(0).toUpperCase() + completedNotify.dateStr.slice(1)} às ${completedNotify.startTime}\n💰 Valor: ${formatCurrency(completedNotify.price)}\n\nObrigada pela preferência! Esperamos te ver em breve. 💗${completedNotify.reviewToken && completedNotify.appointmentId ? `\n\n⭐ Sua opinião é muito importante! Avalie o atendimento:\n${typeof window !== "undefined" ? window.location.origin : ""}/avaliar/${completedNotify.reviewToken}?appointmentId=${completedNotify.appointmentId}` : ""}`)}`}
              target="_blank" rel="noopener noreferrer"
              onClick={() => { setCompletedNotify(null); router.refresh(); }}
              style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, background: "#25D366", color: "white", fontWeight: 700, fontSize: "0.85rem", padding: "10px", borderRadius: 12, textDecoration: "none" }}>
              💬 Enviar pelo WhatsApp
            </a>
            <button onClick={() => { setCompletedNotify(null); router.refresh(); }} style={{ padding: "10px 16px", borderRadius: 12, border: "1.5px solid #EDD8DC", background: "white", color: "#7A6870", fontWeight: 600, fontSize: "0.82rem", cursor: "pointer", fontFamily: "inherit" }}>
              Não enviar
            </button>
          </div>
        </div>
      )}

      {/* ── BANNER: Enviar confirmação de pagamento ── */}
      {confirmedNotify && (
        <div style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", zIndex: 80, background: "white", borderRadius: 20, padding: "16px 20px", border: "2px solid #15803D", boxShadow: "0 8px 32px rgba(21,128,61,0.2)", maxWidth: 460, width: "90%", display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.9rem" }}>✅ Pagamento confirmado!</div>
              <div style={{ color: "#9B8A8F", fontSize: "0.78rem", marginTop: 3 }}>Avisar {confirmedNotify.clientName} sobre a confirmação?</div>
            </div>
            <button onClick={() => { setConfirmedNotify(null); router.refresh(); }} style={{ background: "none", border: "none", cursor: "pointer", color: "#9B8A8F", fontSize: 18, lineHeight: 1, padding: 0 }}>✕</button>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <a
              href={`https://wa.me/55${confirmedNotify.clientPhone.replace(/\D/g, "")}?text=${encodeURIComponent(`Olá ${confirmedNotify.clientName}! 💅\n\nSeu pagamento foi confirmado e seu agendamento está garantido!\n\n✨ *${confirmedNotify.serviceName}*\n📅 ${confirmedNotify.dateStr.charAt(0).toUpperCase() + confirmedNotify.dateStr.slice(1)} às ${confirmedNotify.startTime}\n\nEstamos te esperando! 🌸`)}`}
              target="_blank" rel="noopener noreferrer"
              onClick={() => { setConfirmedNotify(null); router.refresh(); }}
              style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, background: "#25D366", color: "white", fontWeight: 700, fontSize: "0.85rem", padding: "10px", borderRadius: 12, textDecoration: "none" }}>
              💬 Enviar pelo WhatsApp
            </a>
            <button onClick={() => { setConfirmedNotify(null); router.refresh(); }} style={{ padding: "10px 16px", borderRadius: 12, border: "1.5px solid #EDD8DC", background: "white", color: "#7A6870", fontWeight: 600, fontSize: "0.82rem", cursor: "pointer", fontFamily: "inherit" }}>
              Não enviar
            </button>
          </div>
        </div>
      )}

      {/* ── BANNER: Avisar cliente sobre cancelamento ── */}
      {cancelledNotify && (
        <div style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", zIndex: 80, background: "white", borderRadius: 20, padding: "16px 20px", border: "2px solid #EF4444", boxShadow: "0 8px 32px rgba(239,68,68,0.2)", maxWidth: 460, width: "90%", display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.9rem" }}>❌ Agendamento cancelado</div>
              <div style={{ color: "#9B8A8F", fontSize: "0.78rem", marginTop: 3 }}>Deseja avisar {cancelledNotify.clientName} pelo WhatsApp?</div>
            </div>
            <button onClick={() => setCancelledNotify(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#9B8A8F", fontSize: 18, lineHeight: 1, padding: 0 }}>✕</button>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <a
              href={`https://wa.me/55${cancelledNotify.clientPhone.replace(/\D/g, "")}?text=${encodeURIComponent(`Olá ${cancelledNotify.clientName}! Precisamos cancelar seu agendamento:\n\n💅 ${cancelledNotify.serviceName}\n📅 ${cancelledNotify.dateStr.charAt(0).toUpperCase() + cancelledNotify.dateStr.slice(1)} às ${cancelledNotify.startTime}\n\nPedimos desculpas pelo inconveniente. Entre em contato para remarcar! 🌸`)}`}
              target="_blank" rel="noopener noreferrer"
              onClick={() => setCancelledNotify(null)}
              style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, background: "#25D366", color: "white", fontWeight: 700, fontSize: "0.85rem", padding: "10px", borderRadius: 12, textDecoration: "none" }}>
              💬 Avisar pelo WhatsApp
            </a>
            <button onClick={() => setCancelledNotify(null)} style={{ padding: "10px 16px", borderRadius: 12, border: "1.5px solid #EDD8DC", background: "white", color: "#7A6870", fontWeight: 600, fontSize: "0.82rem", cursor: "pointer", fontFamily: "inherit" }}>
              Não avisar
            </button>
          </div>
        </div>
      )}

      {/* ── BANNER: Link de avaliação ── */}
      {reviewBanner && (
        <div style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", zIndex: 80, background: "white", borderRadius: 20, padding: "16px 20px", border: "2px solid #C97B8E", boxShadow: "0 8px 32px rgba(201,123,142,0.25)", maxWidth: 460, width: "90%", display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.9rem" }}>⭐ Peça uma avaliação!</div>
              <div style={{ color: "#9B8A8F", fontSize: "0.78rem", marginTop: 3 }}>Envie o link para sua cliente avaliar o atendimento.</div>
            </div>
            <button onClick={() => setReviewBanner(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#9B8A8F", fontSize: 18, lineHeight: 1, padding: 0 }}>✕</button>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <input readOnly value={`${typeof window !== "undefined" ? window.location.origin : ""}/avaliar/${reviewBanner.token}?appointmentId=${reviewBanner.id}`} style={{ flex: 1, background: "#FBF5F7", borderRadius: 10, border: "1.5px solid #EDD8DC", padding: "8px 12px", fontSize: "0.75rem", color: "#2D2A2B", fontFamily: "inherit" }} />
            <button onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/avaliar/${reviewBanner.token}?appointmentId=${reviewBanner.id}`); setCopied(true); setTimeout(() => setCopied(false), 2000); }} style={{ padding: "8px 14px", borderRadius: 10, border: "none", background: copied ? "#F0FDF4" : "linear-gradient(135deg, #C97B8E, #A85E72)", color: copied ? "#15803D" : "white", fontWeight: 700, fontSize: "0.78rem", cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap" }}>
              {copied ? "✓ Copiado" : "Copiar"}
            </button>
          </div>
        </div>
      )}

      {/* ── BANNER: Avisar cliente sobre reagendamento ── */}
      {rescheduledNotify && (
        <div style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", zIndex: 80, background: "white", borderRadius: 20, padding: "16px 20px", border: "2px solid #C97B8E", boxShadow: "0 8px 32px rgba(201,123,142,0.2)", maxWidth: 460, width: "90%", display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.9rem" }}>📅 Agendamento reagendado!</div>
              <div style={{ color: "#9B8A8F", fontSize: "0.78rem", marginTop: 3 }}>Deseja avisar {rescheduledNotify.clientName} sobre a nova data?</div>
            </div>
            <button onClick={() => setRescheduledNotify(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#9B8A8F", fontSize: 18, lineHeight: 1, padding: 0 }}>✕</button>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <a
              href={`https://wa.me/55${rescheduledNotify.clientPhone.replace(/\D/g, "")}?text=${encodeURIComponent(`Olá ${rescheduledNotify.clientName}! Seu agendamento foi remarcado para uma nova data:\n\n💅 ${rescheduledNotify.serviceName}\n📅 ${rescheduledNotify.dateStr.charAt(0).toUpperCase() + rescheduledNotify.dateStr.slice(1)}\n⏰ ${rescheduledNotify.startTime}\n\nQualquer dúvida, estou à disposição! 🌸`)}`}
              target="_blank" rel="noopener noreferrer"
              onClick={() => setRescheduledNotify(null)}
              style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, background: "#25D366", color: "white", fontWeight: 700, fontSize: "0.85rem", padding: "10px", borderRadius: 12, textDecoration: "none" }}>
              💬 Avisar pelo WhatsApp
            </a>
            <button onClick={() => setRescheduledNotify(null)} style={{ padding: "10px 16px", borderRadius: 12, border: "1.5px solid #EDD8DC", background: "white", color: "#7A6870", fontWeight: 600, fontSize: "0.82rem", cursor: "pointer", fontFamily: "inherit" }}>
              Não avisar
            </button>
          </div>
        </div>
      )}

      {/* ── MODAL: Reagendar ── */}
      {rescheduling && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 60, padding: 16 }} className="modal-center">
          <div style={{ background: "white", borderRadius: 24, padding: "26px 22px", width: "100%", maxWidth: 480, maxHeight: "90vh", overflowY: "auto", fontFamily: "'Plus Jakarta Sans', sans-serif", boxShadow: "0 24px 60px rgba(0,0,0,0.2)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div>
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.2rem", fontWeight: 700, color: "#2D2A2B" }}>Reagendar</h2>
                <p style={{ fontSize: "0.78rem", color: "#9B8A8F", marginTop: 2 }}>{rescheduling.clientName} · {rescheduling.service.name}</p>
              </div>
              <button onClick={() => { setRescheduling(null); setRescheduleSlots([]); setRescheduleError(""); }} style={{ background: "none", border: "none", cursor: "pointer", color: "#9B8A8F", fontSize: 20 }}>✕</button>
            </div>

            <div style={{ background: "#FBF5F7", borderRadius: 12, padding: "10px 14px", border: "1px solid #EDD8DC", fontSize: "0.8rem", color: "#7A6870", marginBottom: 18 }}>
              📅 Data atual: {new Date(rescheduling.date).toLocaleDateString("pt-BR", { weekday: "short", day: "numeric", month: "short" })} às {rescheduling.startTime}
            </div>

            <form onSubmit={handleReschedule} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={lbl}>Nova data *</label>
                <input type="date" value={rescheduleForm.date}
                  onChange={e => {
                    const d = e.target.value;
                    setRescheduleForm({ date: d, startTime: "" });
                    setRescheduleError("");
                    fetchRescheduleSlots(rescheduling, d);
                  }}
                  style={inp("rd")} {...fp("rd")} required min={new Date().toISOString().split("T")[0]} />
              </div>

              {rescheduleForm.date && (
                <div>
                  <label style={lbl}>Horário disponível *</label>
                  {rescheduleLoadingSlots ? (
                    <p style={{ fontSize: "0.82rem", color: "#9B8A8F" }}>⏳ Verificando horários...</p>
                  ) : rescheduleSlots.length === 0 ? (
                    <p style={{ fontSize: "0.82rem", color: "#B45309", background: "#FFFBEB", padding: "10px 12px", borderRadius: 10, border: "1px solid #FDE68A" }}>
                      ⚠️ Nenhum horário disponível nesta data.
                    </p>
                  ) : (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
                      {rescheduleSlots.map(t => (
                        <button key={t} type="button"
                          onClick={() => setRescheduleForm(f => ({ ...f, startTime: t }))}
                          style={{ padding: "9px 4px", borderRadius: 10, fontWeight: 700, fontSize: "0.85rem", cursor: "pointer", fontFamily: "inherit", border: "none", background: rescheduleForm.startTime === t ? "linear-gradient(135deg, #C97B8E, #A85E72)" : "#FBF5F7", color: rescheduleForm.startTime === t ? "white" : "#2D2A2B", boxShadow: rescheduleForm.startTime === t ? "0 4px 10px rgba(201,123,142,0.35)" : "none" }}>
                          {t}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {rescheduleError && (
                <div style={{ background: "#FFF0F0", border: "1px solid #FFD5D5", color: "#C0392B", borderRadius: 10, padding: "10px 14px", fontSize: "0.82rem" }}>
                  ⚠️ {rescheduleError}
                </div>
              )}

              <div style={{ display: "flex", gap: 10 }}>
                <button type="button" onClick={() => { setRescheduling(null); setRescheduleSlots([]); setRescheduleError(""); }} style={{ flex: 1, padding: "11px", borderRadius: 12, border: "1.5px solid #EDD8DC", background: "white", color: "#7A6870", fontWeight: 600, fontSize: "0.875rem", cursor: "pointer", fontFamily: "inherit" }}>Cancelar</button>
                <button type="submit" disabled={rescheduleLoading || !rescheduleForm.startTime} style={{ flex: 1, padding: "11px", borderRadius: 12, border: "none", background: rescheduleForm.startTime ? "linear-gradient(135deg, #C97B8E, #A85E72)" : "#EDD8DC", color: "white", fontWeight: 700, fontSize: "0.875rem", cursor: rescheduleForm.startTime ? "pointer" : "not-allowed", fontFamily: "inherit", boxShadow: rescheduleForm.startTime ? "0 4px 14px rgba(201,123,142,0.3)" : "none" }}>
                  {rescheduleLoading ? "Salvando..." : "✓ Confirmar nova data"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL: Novo agendamento ── */}
      {modal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 60, padding: 16 }} className="modal-center">
          <div style={{ background: "white", borderRadius: 24, padding: "26px 22px", width: "100%", maxWidth: 480, maxHeight: "90vh", overflowY: "auto", fontFamily: "'Plus Jakarta Sans', sans-serif", boxShadow: "0 24px 60px rgba(0,0,0,0.2)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.2rem", fontWeight: 700, color: "#2D2A2B" }}>Novo agendamento</h2>
              <button onClick={() => setModal(false)} style={{ background: "none", border: "none", cursor: "pointer", color: "#9B8A8F", fontSize: 20 }}>✕</button>
            </div>

            {error && <div style={{ background: "#FFF0F0", border: "1px solid #FFD5D5", color: "#C0392B", borderRadius: 12, padding: "10px 14px", fontSize: "0.85rem", marginBottom: 14 }}>{error}</div>}

            <form onSubmit={handleNew} style={{ display: "flex", flexDirection: "column", gap: 13 }}>
              <div>
                <label style={lbl}>Serviço *</label>
                <select value={form.serviceId} onChange={e => setForm({...form, serviceId: e.target.value})} style={{ ...inp("svc"), cursor: "pointer" }} {...fp("svc")} required>
                  <option value="">Selecione um serviço...</option>
                  {services.map(s => <option key={s.id} value={s.id}>{s.name} — {formatCurrency(s.price)} ({s.duration}min)</option>)}
                </select>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={lbl}>Data *</label>
                  <input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} style={inp("date")} {...fp("date")} required />
                </div>
                <div>
                  <label style={lbl}>Horário *</label>
                  <input type="time" value={form.startTime} onChange={e => setForm({...form, startTime: e.target.value})} style={inp("time")} {...fp("time")} required />
                </div>
              </div>

              {selectedService && (
                <div style={{ background: "linear-gradient(135deg, #FEF0F3, #F9E8EC)", borderRadius: 12, padding: "10px 14px", border: "1px solid #EDD8DC", fontSize: "0.8rem", color: "#A85E72" }}>
                  ⏱ Duração: {selectedService.duration} min · 💰 Valor: {formatCurrency(selectedService.price)}
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={lbl}>Nome da cliente *</label>
                  <input value={form.clientName} onChange={e => setForm({...form, clientName: e.target.value})} style={inp("cn")} {...fp("cn")} placeholder="Gabriela" required />
                </div>
                <div>
                  <label style={lbl}>WhatsApp *</label>
                  <input value={form.clientPhone} onChange={e => setForm({...form, clientPhone: e.target.value})} style={inp("cp")} {...fp("cp")} placeholder="11999999999" required />
                </div>
              </div>

              <div>
                <label style={lbl}>Observações</label>
                <textarea value={form.clientNotes} onChange={e => setForm({...form, clientNotes: e.target.value})} style={{ ...inp("notes"), resize: "none", height: 60 }} {...fp("notes")} placeholder="Preferências, alergias..." />
              </div>

              <div style={{ display: "flex", gap: 10, paddingTop: 4 }}>
                <button type="button" onClick={() => setModal(false)} style={{ flex: 1, padding: "11px", borderRadius: 12, border: "1.5px solid #EDD8DC", background: "white", color: "#7A6870", fontWeight: 600, fontSize: "0.875rem", cursor: "pointer", fontFamily: "inherit" }}>Cancelar</button>
                <button type="submit" disabled={loading} style={{ flex: 1, padding: "11px", borderRadius: 12, border: "none", background: "linear-gradient(135deg, #C97B8E, #A85E72)", color: "white", fontWeight: 700, fontSize: "0.875rem", cursor: "pointer", fontFamily: "inherit", boxShadow: "0 4px 14px rgba(201,123,142,0.3)" }}>
                  {loading ? "Salvando..." : "Agendar ✓"}
                </button>
              </div>
            </form>
          </div>
          <style>{`@media(min-width:768px){ .modal-center{ align-items:center !important; } }`}</style>
        </div>
      )}
    </div>
  );
}
