"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";

const MONTHS_PT = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
const WEEKDAYS = ["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"];

type AppInfo = {
  id: string;
  clientName: string;
  serviceName: string;
  date: string;
  startTime: string;
  userId: string;
  serviceId: string;
};

function RescheduleContent() {
  const params = useSearchParams();
  const appointmentId = params.get("id");
  const token = params.get("token");

  const [appt, setAppt] = useState<AppInfo | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const [step, setStep] = useState<"date" | "time" | "done">("date");
  const [calYear, setCalYear] = useState(new Date().getFullYear());
  const [calMonth, setCalMonth] = useState(new Date().getMonth());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [availableTimes, setAvailableTimes] = useState<string[]>([]);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [loadingTimes, setLoadingTimes] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!appointmentId || !token) { setError("Link inválido."); setLoading(false); return; }
    fetch(`/api/appointments/cancel/${token}?appointmentId=${appointmentId}`)
      .then(r => r.json())
      .then(d => {
        if (d.error) { setError(d.error); } else { setAppt(d); }
        setLoading(false);
      })
      .catch(() => { setError("Erro ao carregar agendamento."); setLoading(false); });
  }, [appointmentId, token]);

  async function loadTimes(date: Date) {
    if (!appt) return;
    setLoadingTimes(true);
    setAvailableTimes([]);
    const dateStr = date.toISOString().split("T")[0];
    try {
      const res = await fetch(`/api/appointments/available-times?userId=${appt.userId}&serviceId=${appt.serviceId}&date=${dateStr}`);
      const data = await res.json();
      setAvailableTimes(data.times || []);
    } finally {
      setLoadingTimes(false);
    }
  }

  function selectDate(d: Date) {
    setSelectedDate(d);
    loadTimes(d);
    setStep("time");
  }

  async function handleSubmit() {
    if (!selectedDate || !selectedTime || !appointmentId || !token) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/appointments/reschedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          appointmentId,
          token,
          date: selectedDate.toISOString().split("T")[0],
          startTime: selectedTime,
        }),
      });
      if (res.ok) {
        setStep("done");
      } else {
        const d = await res.json();
        setError(d.error || "Erro ao reagendar.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  const baseStyle: React.CSSProperties = {
    minHeight: "100vh", background: "linear-gradient(135deg, #FDF8F6 0%, #F9EEF2 100%)",
    display: "flex", alignItems: "center", justifyContent: "center",
    padding: "20px 16px", fontFamily: "'Plus Jakarta Sans', sans-serif",
  };

  if (loading) return <div style={baseStyle}><p style={{ color: "#9B8A8F" }}>Carregando...</p></div>;
  if (error)   return <div style={baseStyle}><div style={{ background: "white", borderRadius: 20, padding: 32, maxWidth: 400, textAlign: "center" }}><p style={{ color: "#E57373" }}>{error}</p></div></div>;

  if (step === "done") {
    const dateStr = selectedDate!.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
    return (
      <div style={baseStyle}>
        <div style={{ background: "white", borderRadius: 24, padding: "32px 24px", maxWidth: 400, width: "100%", textAlign: "center", boxShadow: "0 24px 60px rgba(0,0,0,0.1)" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.4rem", color: "#2D2A2B", marginBottom: 12 }}>Reagendado!</h2>
          <p style={{ color: "#6B6070", fontSize: "0.9rem", lineHeight: 1.5 }}>
            Seu agendamento foi marcado para <strong>{dateStr}</strong> às <strong>{selectedTime}</strong>. Até lá! 💗
          </p>
        </div>
      </div>
    );
  }

  // Calendar
  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const today = new Date(); today.setHours(0, 0, 0, 0);

  return (
    <div style={baseStyle}>
      <div style={{ background: "white", borderRadius: 24, padding: "28px 20px", maxWidth: 420, width: "100%", boxShadow: "0 24px 60px rgba(0,0,0,0.1)" }}>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.4rem", fontWeight: 700, color: "#2D2A2B", marginBottom: 4 }}>Reagendar</h2>
        <p style={{ color: "#9B8A8F", fontSize: "0.85rem", marginBottom: 20 }}>
          {appt?.clientName} · {appt?.serviceName}
        </p>

        {step === "date" && (
          <>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <button onClick={() => { if (calMonth === 0) { setCalYear(y => y-1); setCalMonth(11); } else setCalMonth(m => m-1); }}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#C97B8E", fontSize: 18 }}>‹</button>
              <span style={{ fontWeight: 700, color: "#2D2A2B" }}>{MONTHS_PT[calMonth]} {calYear}</span>
              <button onClick={() => { if (calMonth === 11) { setCalYear(y => y+1); setCalMonth(0); } else setCalMonth(m => m+1); }}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#C97B8E", fontSize: 18 }}>›</button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4, marginBottom: 8 }}>
              {WEEKDAYS.map(d => <div key={d} style={{ textAlign: "center", fontSize: "0.7rem", fontWeight: 700, color: "#9B8A8F", padding: "4px 0" }}>{d}</div>)}
              {Array.from({ length: firstDay }).map((_, i) => <div key={`e${i}`} />)}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const d = new Date(calYear, calMonth, i + 1);
                const past = d < today;
                return (
                  <button key={i} disabled={past} onClick={() => selectDate(d)}
                    style={{ aspectRatio: "1", borderRadius: 8, border: "none", background: past ? "transparent" : "none",
                      color: past ? "#DDD" : "#2D2A2B", cursor: past ? "default" : "pointer",
                      fontSize: "0.85rem", fontWeight: 600, fontFamily: "inherit",
                      transition: "all 0.15s" }}
                    onMouseEnter={e => { if (!past) (e.target as HTMLButtonElement).style.background = "#FDF0F3"; }}
                    onMouseLeave={e => { (e.target as HTMLButtonElement).style.background = "transparent"; }}
                  >{i + 1}</button>
                );
              })}
            </div>
          </>
        )}

        {step === "time" && (
          <>
            <button onClick={() => setStep("date")} style={{ background: "none", border: "none", cursor: "pointer", color: "#C97B8E", fontSize: "0.85rem", marginBottom: 12, padding: 0 }}>
              ← Voltar
            </button>
            <p style={{ color: "#2D2A2B", fontWeight: 600, marginBottom: 12, fontSize: "0.9rem" }}>
              {selectedDate?.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}
            </p>
            {loadingTimes ? (
              <p style={{ color: "#9B8A8F", fontSize: "0.9rem" }}>Verificando horários...</p>
            ) : availableTimes.length === 0 ? (
              <p style={{ color: "#9B8A8F", fontSize: "0.9rem" }}>Sem horários disponíveis neste dia.</p>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 20 }}>
                {availableTimes.map(t => (
                  <button key={t} onClick={() => setSelectedTime(t)}
                    style={{ padding: "10px 4px", borderRadius: 10, border: selectedTime === t ? "2px solid #C97B8E" : "1.5px solid #EDD8DC",
                      background: selectedTime === t ? "#FDF0F3" : "white", color: selectedTime === t ? "#C97B8E" : "#2D2A2B",
                      fontWeight: 600, fontSize: "0.85rem", cursor: "pointer", fontFamily: "inherit" }}>
                    {t}
                  </button>
                ))}
              </div>
            )}
            {selectedTime && (
              <button onClick={handleSubmit} disabled={submitting}
                style={{ width: "100%", padding: "14px", borderRadius: 14, border: "none",
                  background: "linear-gradient(135deg, #C97B8E, #A85E72)", color: "white",
                  fontWeight: 700, fontSize: "0.9rem", cursor: "pointer", fontFamily: "inherit" }}>
                {submitting ? "Reagendando..." : `Confirmar ${selectedTime}`}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function ReschedulePage() {
  return <Suspense fallback={<div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}><p>Carregando...</p></div>}><RescheduleContent /></Suspense>;
}
