"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const DAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const DAY_EMOJI: Record<number, string> = { 0:"☀️", 1:"🌙", 2:"🌙", 3:"🌙", 4:"🌙", 5:"🌙", 6:"🌟" };

type WorkingHour = {
  id: string; dayOfWeek: number; startTime: string; endTime: string;
  lunchStart: string | null; lunchEnd: string | null; isActive: boolean;
};

export default function HorariosForm({ workingHours }: { workingHours: WorkingHour[] }) {
  const router = useRouter();
  const [hours, setHours] = useState(
    workingHours.length > 0
      ? workingHours
      : [1,2,3,4,5,6].map((d) => ({ id: "", dayOfWeek: d, startTime: "09:00", endTime: "18:00", lunchStart: "12:00", lunchEnd: "13:00", isActive: true }))
  );
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  function update(dayOfWeek: number, field: string, value: string | boolean) {
    setHours(hours.map((h) => h.dayOfWeek === dayOfWeek ? { ...h, [field]: value } : h));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/working-hours", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ workingHours: hours }) });
    setLoading(false);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
    router.refresh();
  }

  const displayedDays = [1,2,3,4,5,6,0].map((d) => {
    const existing = hours.find((h) => h.dayOfWeek === d);
    return existing || { id: "", dayOfWeek: d, startTime: "09:00", endTime: "18:00", lunchStart: "12:00", lunchEnd: "13:00", isActive: false };
  });

  const timeInp: React.CSSProperties = {
    width: "100%", background: "#FBF5F7", borderRadius: 10, padding: "9px 12px",
    fontSize: "0.82rem", color: "#2D2A2B", fontFamily: "inherit", outline: "none",
    border: "1.5px solid #EDD8DC", boxSizing: "border-box",
    transition: "border-color 0.2s",
  };
  const lbl: React.CSSProperties = { display: "block", fontSize: "0.68rem", fontWeight: 700, color: "#9B8A8F", textTransform: "uppercase", letterSpacing: "0.4px", marginBottom: 5 };

  return (
    <div style={{ background: "white", borderRadius: 20, padding: "24px", border: "1px solid #F0E0E5", boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
      {/* Section header */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 22 }}>
        <div style={{ width: 38, height: 38, borderRadius: 12, background: "linear-gradient(135deg, #FEF0F3, #F9E8EC)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, border: "1px solid #EDD8DC" }}>
          🕐
        </div>
        <div>
          <h2 style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "1rem" }}>Horários de atendimento</h2>
          <p style={{ fontSize: "0.78rem", color: "#9B8A8F" }}>Defina quando você atende</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {displayedDays.map((day) => (
          <div key={day.dayOfWeek} style={{
            borderRadius: 16, padding: "14px 16px",
            border: day.isActive ? "1px solid #EDD8DC" : "1px solid #F0E0E5",
            background: day.isActive ? "white" : "#FBF5F7",
            transition: "all 0.2s",
          }}>
            {/* Day toggle row */}
            <label style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer", marginBottom: day.isActive ? 14 : 0 }}>
              <div style={{
                width: 42, height: 24, borderRadius: 100, position: "relative",
                background: day.isActive ? "linear-gradient(135deg, #C97B8E, #A85E72)" : "#E5D5D9",
                transition: "background 0.2s", flexShrink: 0,
              }}>
                <div style={{
                  position: "absolute", top: 3, left: day.isActive ? 20 : 3,
                  width: 18, height: 18, borderRadius: "50%", background: "white",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.2)", transition: "left 0.2s",
                }} />
                <input type="checkbox" checked={day.isActive} onChange={(e) => {
                  const existing = hours.find((h) => h.dayOfWeek === day.dayOfWeek);
                  if (existing) { update(day.dayOfWeek, "isActive", e.target.checked); }
                  else { setHours([...hours, { ...day, isActive: e.target.checked }]); }
                }} style={{ position: "absolute", opacity: 0, width: "100%", height: "100%", cursor: "pointer", margin: 0 }} />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 16 }}>{DAY_EMOJI[day.dayOfWeek]}</span>
                <span style={{ fontWeight: day.isActive ? 700 : 500, color: day.isActive ? "#2D2A2B" : "#9B8A8F", fontSize: "0.9rem" }}>
                  {DAYS[day.dayOfWeek]}
                </span>
                {!day.isActive && <span style={{ fontSize: "0.72rem", color: "#C0AEB3" }}>· Fechado</span>}
              </div>
            </label>

            {day.isActive && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }} className="hours-grid">
                <div>
                  <label style={lbl}>Início</label>
                  <input type="time" value={day.startTime} onChange={(e) => update(day.dayOfWeek, "startTime", e.target.value)} style={timeInp} />
                </div>
                <div>
                  <label style={lbl}>Término</label>
                  <input type="time" value={day.endTime} onChange={(e) => update(day.dayOfWeek, "endTime", e.target.value)} style={timeInp} />
                </div>
                <div>
                  <label style={lbl}>Almoço início</label>
                  <input type="time" value={day.lunchStart || ""} onChange={(e) => update(day.dayOfWeek, "lunchStart", e.target.value)} style={timeInp} />
                </div>
                <div>
                  <label style={lbl}>Almoço fim</label>
                  <input type="time" value={day.lunchEnd || ""} onChange={(e) => update(day.dayOfWeek, "lunchEnd", e.target.value)} style={timeInp} />
                </div>
                <style>{`@media(max-width:600px){ .hours-grid{ grid-template-columns: 1fr 1fr !important; } }`}</style>
              </div>
            )}
          </div>
        ))}

        <div style={{ marginTop: 8 }}>
          <button type="submit" disabled={loading} style={{
            background: success ? "linear-gradient(135deg, #15803D, #166534)" : "linear-gradient(135deg, #C97B8E, #A85E72)",
            color: "white", fontWeight: 700, fontSize: "0.875rem",
            padding: "12px 24px", borderRadius: 14, border: "none",
            cursor: "pointer", fontFamily: "inherit",
            boxShadow: "0 4px 14px rgba(201,123,142,0.3)", transition: "all 0.3s",
          }}>
            {success ? "✓ Salvo!" : loading ? "Salvando..." : "💾 Salvar horários"}
          </button>
        </div>
      </form>
    </div>
  );
}
