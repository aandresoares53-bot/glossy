"use client";

import { useState, useEffect } from "react";
import { formatCurrency, formatPhone } from "@/lib/utils";

type Service = { id: string; name: string; description: string | null; price: number; duration: number };
type WorkingHour = { dayOfWeek: number; startTime: string; endTime: string; lunchStart: string | null; lunchEnd: string | null };

const STEPS = ["Serviço", "Data", "Horário", "Seus dados", "Confirmação"];

export default function BookingFlow({ userId, services, workingHours, nailDesignerPhone, nailDesignerName }: {
  userId: string; services: Service[]; workingHours: WorkingHour[]; nailDesignerPhone: string; nailDesignerName: string;
}) {
  const [step, setStep] = useState(0);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [availableTimes, setAvailableTimes] = useState<string[]>([]);
  const [loadingTimes, setLoadingTimes] = useState(false);
  const [clientInfo, setClientInfo] = useState({ name: "", phone: "", notes: "" });
  const [focused, setFocused] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [booked, setBooked] = useState(false);

  const workingDays = workingHours.map((wh) => wh.dayOfWeek);

  useEffect(() => {
    if (!selectedService || !selectedDate) return;
    setLoadingTimes(true);
    const dateStr = selectedDate.toISOString().split("T")[0];
    fetch(`/api/appointments/available-times?userId=${userId}&serviceId=${selectedService.id}&date=${dateStr}`)
      .then((r) => r.json())
      .then((data) => { setAvailableTimes(data.times || []); setLoadingTimes(false); });
  }, [selectedService, selectedDate, userId]);

  function getDaysInMonth(year: number, month: number) {
    const days = [];
    const date = new Date(year, month, 1);
    while (date.getMonth() === month) { days.push(new Date(date)); date.setDate(date.getDate() + 1); }
    return days;
  }

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth());
  const days = getDaysInMonth(calYear, calMonth);
  const firstDayOfWeek = new Date(calYear, calMonth, 1).getDay();

  async function handleBook() {
    if (!selectedService || !selectedDate || !selectedTime || !clientInfo.name || !clientInfo.phone) return;
    setSubmitting(true);
    const res = await fetch("/api/appointments", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, serviceId: selectedService.id, clientName: clientInfo.name, clientPhone: clientInfo.phone.replace(/\D/g, ""), clientNotes: clientInfo.notes, date: selectedDate.toISOString(), startTime: selectedTime }),
    });
    setSubmitting(false);
    if (res.ok) setBooked(true);
  }

  // Shared styles
  const card: React.CSSProperties = { background: "white", borderRadius: 20, border: "1px solid #F0E0E5", boxShadow: "0 2px 12px rgba(0,0,0,0.04)" };
  const lbl: React.CSSProperties = { display: "block", fontSize: "0.72rem", fontWeight: 700, color: "#7A6870", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 6 };
  const inp = (f: string): React.CSSProperties => ({ width: "100%", background: "#FBF5F7", borderRadius: 12, padding: "11px 14px", fontSize: "0.875rem", color: "#2D2A2B", fontFamily: "inherit", outline: "none", border: focused === f ? "1.5px solid #C97B8E" : "1.5px solid #EDD8DC", boxShadow: focused === f ? "0 0 0 3px rgba(201,123,142,0.12)" : "none", transition: "all 0.2s", boxSizing: "border-box" });
  const fp = (f: string) => ({ onFocus: () => setFocused(f), onBlur: () => setFocused(null) });
  const primaryBtn: React.CSSProperties = { width: "100%", padding: "13px", borderRadius: 14, border: "none", background: "linear-gradient(135deg, #C97B8E, #A85E72)", color: "white", fontWeight: 700, fontSize: "0.95rem", cursor: "pointer", fontFamily: "inherit", boxShadow: "0 4px 14px rgba(201,123,142,0.3)" };
  const backBtn: React.CSSProperties = { background: "none", border: "none", cursor: "pointer", color: "#9B8A8F", fontSize: "1.3rem", padding: "4px 8px", lineHeight: 1 };

  if (booked) {
    const dateStr = selectedDate!.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
    const msg = encodeURIComponent(`Olá ${nailDesignerName}! Acabei de agendar:\n\n📋 Serviço: ${selectedService!.name}\n📅 Data: ${dateStr}\n⏰ Horário: ${selectedTime}\n👤 Nome: ${clientInfo.name}\n\nAguardo confirmação! 💅`);
    const waLink = `https://wa.me/55${nailDesignerPhone.replace(/\D/g, "")}?text=${msg}`;

    return (
      <div style={{ ...card, padding: "40px 24px", textAlign: "center" }}>
        <div style={{ width: 64, height: 64, background: "#F0FDF4", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: 28 }}>✅</div>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700, color: "#2D2A2B", marginBottom: 8 }}>Agendamento realizado!</h2>
        <p style={{ color: "#9B8A8F", fontSize: "0.875rem", marginBottom: 24 }}>{selectedService!.name} · {selectedDate!.toLocaleDateString("pt-BR")} às {selectedTime}</p>
        <a href={waLink} target="_blank" rel="noopener noreferrer"
          style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#25D366", color: "white", fontWeight: 700, fontSize: "0.95rem", padding: "13px 24px", borderRadius: 14, textDecoration: "none", boxShadow: "0 4px 14px rgba(37,211,102,0.3)" }}>
          💬 Confirmar no WhatsApp
        </a>
        <p style={{ fontSize: "0.75rem", color: "#9B8A8F", marginTop: 16 }}>Envie o comprovante para a nail designer confirmar seu horário.</p>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Progress bar */}
      <div style={{ display: "flex", gap: 4 }}>
        {STEPS.map((s, i) => (
          <div key={s} style={{ flex: 1, height: 4, borderRadius: 100, background: i <= step ? "#C97B8E" : "#F3E5E8", transition: "background 0.3s" }} />
        ))}
      </div>
      <p style={{ fontSize: "0.82rem", color: "#9B8A8F", fontWeight: 600 }}>Passo {step + 1} de {STEPS.length}: {STEPS[step]}</p>

      {/* Step 0: Serviço */}
      {step === 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700, color: "#2D2A2B" }}>Escolha o serviço</h2>
          {services.length === 0 && <p style={{ color: "#9B8A8F", textAlign: "center", padding: "32px 0" }}>Nenhum serviço disponível no momento.</p>}
          {services.map((s) => (
            <button key={s.id} onClick={() => { setSelectedService(s); setStep(1); }} style={{ ...card, padding: "16px", textAlign: "left", cursor: "pointer", border: selectedService?.id === s.id ? "2px solid #C97B8E" : "1px solid #F0E0E5", width: "100%", background: "white", fontFamily: "inherit" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.95rem" }}>{s.name}</div>
                  {s.description && <div style={{ fontSize: "0.78rem", color: "#9B8A8F", marginTop: 4 }}>{s.description}</div>}
                </div>
                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  <div style={{ fontWeight: 700, color: "#C97B8E", fontSize: "1.05rem" }}>{formatCurrency(s.price)}</div>
                  <div style={{ fontSize: "0.73rem", color: "#9B8A8F", marginTop: 2 }}>⏱ {s.duration} min</div>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Step 1: Data */}
      {step === 1 && (
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
            <button onClick={() => setStep(0)} style={backBtn}>‹</button>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700, color: "#2D2A2B" }}>Escolha a data</h2>
          </div>
          <div style={{ ...card, padding: 20 }}>
            {/* Month nav */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <button onClick={() => { if (calMonth === 0) { setCalMonth(11); setCalYear(y => y - 1); } else setCalMonth(m => m - 1); }} style={{ background: "none", border: "1px solid #EDD8DC", borderRadius: 10, width: 36, height: 36, cursor: "pointer", fontSize: "1.1rem", color: "#9B8A8F" }}>‹</button>
              <span style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.95rem", textTransform: "capitalize" }}>
                {new Date(calYear, calMonth).toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}
              </span>
              <button onClick={() => { if (calMonth === 11) { setCalMonth(0); setCalYear(y => y + 1); } else setCalMonth(m => m + 1); }} style={{ background: "none", border: "1px solid #EDD8DC", borderRadius: 10, width: 36, height: 36, cursor: "pointer", fontSize: "1.1rem", color: "#9B8A8F" }}>›</button>
            </div>
            {/* Day labels */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4, marginBottom: 8 }}>
              {["D","S","T","Q","Q","S","S"].map((d, i) => <div key={i} style={{ textAlign: "center", fontSize: "0.72rem", fontWeight: 700, color: "#C0AEB3", padding: "4px 0" }}>{d}</div>)}
            </div>
            {/* Days */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
              {Array(firstDayOfWeek).fill(null).map((_, i) => <div key={`e${i}`} />)}
              {days.map((day) => {
                const isPast = day < today;
                const isWorkday = workingDays.includes(day.getDay());
                const isSelected = selectedDate?.toDateString() === day.toDateString();
                const disabled = isPast || !isWorkday;
                return (
                  <button key={day.toISOString()} disabled={disabled} onClick={() => { setSelectedDate(day); setSelectedTime(null); setStep(2); }}
                    style={{ aspectRatio: "1", borderRadius: 10, border: "none", fontSize: "0.875rem", fontWeight: 600, cursor: disabled ? "not-allowed" : "pointer", fontFamily: "inherit", background: isSelected ? "#C97B8E" : "transparent", color: isSelected ? "white" : disabled ? "#EDD8DC" : "#2D2A2B", transition: "all 0.15s" }}>
                    {day.getDate()}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Horário */}
      {step === 2 && (
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <button onClick={() => setStep(1)} style={backBtn}>‹</button>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700, color: "#2D2A2B" }}>Escolha o horário</h2>
          </div>
          <p style={{ fontSize: "0.85rem", color: "#9B8A8F", marginBottom: 16, textTransform: "capitalize" }}>
            {selectedDate!.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}
          </p>
          {loadingTimes ? (
            <p style={{ color: "#9B8A8F", textAlign: "center", padding: "32px 0" }}>Carregando horários...</p>
          ) : availableTimes.length === 0 ? (
            <div style={{ ...card, padding: "32px 20px", textAlign: "center" }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>😔</div>
              <p style={{ color: "#9B8A8F", fontSize: "0.875rem" }}>Nenhum horário disponível neste dia.</p>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
              {availableTimes.map((time) => (
                <button key={time} onClick={() => { setSelectedTime(time); setStep(3); }}
                  style={{ padding: "12px 8px", borderRadius: 12, fontWeight: 600, fontSize: "0.9rem", cursor: "pointer", fontFamily: "inherit", border: selectedTime === time ? "none" : "1px solid #F0E0E5", background: selectedTime === time ? "linear-gradient(135deg, #C97B8E, #A85E72)" : "white", color: selectedTime === time ? "white" : "#2D2A2B", boxShadow: selectedTime === time ? "0 4px 14px rgba(201,123,142,0.3)" : "none", transition: "all 0.15s" }}>
                  {time}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Step 3: Seus dados */}
      {step === 3 && (
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
            <button onClick={() => setStep(2)} style={backBtn}>‹</button>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700, color: "#2D2A2B" }}>Seus dados</h2>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <label style={lbl}>Nome completo *</label>
              <input value={clientInfo.name} onChange={(e) => setClientInfo({ ...clientInfo, name: e.target.value })} style={inp("name")} {...fp("name")} placeholder="Seu nome" />
            </div>
            <div>
              <label style={lbl}>WhatsApp *</label>
              <input value={clientInfo.phone} onChange={(e) => setClientInfo({ ...clientInfo, phone: e.target.value })} style={inp("phone")} {...fp("phone")} placeholder="(11) 99999-9999" />
            </div>
            <div>
              <label style={lbl}>Observações (opcional)</label>
              <textarea value={clientInfo.notes} onChange={(e) => setClientInfo({ ...clientInfo, notes: e.target.value })} style={{ ...inp("notes"), resize: "none", height: 80 }} {...fp("notes")} placeholder="Ex: unha quebrada, alergia a..." />
            </div>
            <button onClick={() => { if (clientInfo.name && clientInfo.phone) setStep(4); }} disabled={!clientInfo.name || !clientInfo.phone}
              style={{ ...primaryBtn, opacity: !clientInfo.name || !clientInfo.phone ? 0.5 : 1, cursor: !clientInfo.name || !clientInfo.phone ? "not-allowed" : "pointer" }}>
              Continuar →
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Confirmação */}
      {step === 4 && (
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
            <button onClick={() => setStep(3)} style={backBtn}>‹</button>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700, color: "#2D2A2B" }}>Confirmar agendamento</h2>
          </div>
          <div style={{ ...card, padding: "20px", marginBottom: 20 }}>
            {[
              { label: "Serviço", value: selectedService!.name },
              { label: "Data", value: selectedDate!.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }) },
              { label: "Horário", value: selectedTime! },
              { label: "Duração", value: `${selectedService!.duration} minutos` },
              { label: "Valor", value: formatCurrency(selectedService!.price) },
              { label: "Nome", value: clientInfo.name },
              { label: "WhatsApp", value: formatPhone(clientInfo.phone) },
            ].map(({ label, value }, i, arr) => (
              <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "10px 0", borderBottom: i < arr.length - 1 ? "1px solid #F3E5E8" : "none" }}>
                <span style={{ fontSize: "0.82rem", color: "#9B8A8F" }}>{label}</span>
                <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "#2D2A2B", textAlign: "right", maxWidth: "60%", textTransform: "capitalize" }}>{value}</span>
              </div>
            ))}
          </div>
          <button onClick={handleBook} disabled={submitting} style={{ ...primaryBtn, opacity: submitting ? 0.7 : 1 }}>
            {submitting ? "Agendando..." : "✓ Confirmar agendamento"}
          </button>
        </div>
      )}
    </div>
  );
}
