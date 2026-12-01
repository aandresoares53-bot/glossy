"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type BlockedDate = { id: string; date: string; reason: string | null };

export default function DatasBlockeadasForm({ initialDates }: { initialDates: BlockedDate[] }) {
  const router = useRouter();
  const [dates, setDates] = useState<BlockedDate[]>(initialDates);
  const [date, setDate] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);

  const inp = (f: string): React.CSSProperties => ({
    width: "100%", background: "#FBF5F7", borderRadius: 12, padding: "11px 14px",
    fontSize: "0.875rem", color: "#2D2A2B", fontFamily: "inherit", outline: "none",
    border: focused === f ? "1.5px solid #C97B8E" : "1.5px solid #EDD8DC",
    boxShadow: focused === f ? "0 0 0 3px rgba(201,123,142,0.12)" : "none",
    transition: "all 0.2s", boxSizing: "border-box",
  });
  const lbl: React.CSSProperties = { display: "block", fontSize: "0.72rem", fontWeight: 700, color: "#7A6870", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 6 };

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!date) return;
    setLoading(true);
    const res = await fetch("/api/blocked-dates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date, reason }),
    });
    if (res.ok) {
      const created = await res.json();
      setDates(prev => [...prev, { id: created.id, date: created.date.split("T")[0], reason: created.reason }].sort((a, b) => a.date.localeCompare(b.date)));
      setDate("");
      setReason("");
      router.refresh();
    }
    setLoading(false);
  }

  async function handleRemove(dateStr: string) {
    await fetch(`/api/blocked-dates?date=${dateStr}`, { method: "DELETE" });
    setDates(prev => prev.filter(d => d.date !== dateStr));
    router.refresh();
  }

  return (
    <div style={{ background: "white", borderRadius: 20, padding: "24px", border: "1px solid #F0E0E5", boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 22 }}>
        <div style={{ width: 38, height: 38, borderRadius: 12, background: "linear-gradient(135deg, #FEF0F3, #F9E8EC)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, border: "1px solid #EDD8DC" }}>
          🚫
        </div>
        <div>
          <h2 style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "1rem" }}>Datas bloqueadas</h2>
          <p style={{ fontSize: "0.78rem", color: "#9B8A8F" }}>Dias em que você não atende (férias, feriados...)</p>
        </div>
      </div>

      <form onSubmit={handleAdd} style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }} className="blocked-grid">
          <div>
            <label style={lbl}>Data *</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} style={inp("date")}
              onFocus={() => setFocused("date")} onBlur={() => setFocused(null)} required />
          </div>
          <div>
            <label style={lbl}>Motivo (opcional)</label>
            <input value={reason} onChange={e => setReason(e.target.value)} style={inp("reason")} placeholder="Ex: Férias, feriado..."
              onFocus={() => setFocused("reason")} onBlur={() => setFocused(null)} />
          </div>
        </div>
        <div>
          <button type="submit" disabled={loading || !date} style={{
            background: "linear-gradient(135deg, #C97B8E, #A85E72)", color: "white",
            fontWeight: 700, fontSize: "0.875rem", padding: "11px 22px",
            borderRadius: 12, border: "none", cursor: date ? "pointer" : "not-allowed",
            fontFamily: "inherit", boxShadow: "0 4px 14px rgba(201,123,142,0.3)", opacity: date ? 1 : 0.6,
          }}>
            {loading ? "Salvando..." : "+ Bloquear data"}
          </button>
        </div>
      </form>

      {dates.length === 0 ? (
        <div style={{ textAlign: "center", padding: "20px 0", color: "#C0AEB3", fontSize: "0.85rem" }}>
          Nenhuma data bloqueada 🌸
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {dates.map(d => (
            <div key={d.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#FBF5F7", borderRadius: 12, padding: "10px 14px", border: "1px solid #EDD8DC" }}>
              <div>
                <span style={{ fontWeight: 600, color: "#2D2A2B", fontSize: "0.875rem" }}>
                  {new Date(d.date + "T12:00:00").toLocaleDateString("pt-BR", { weekday: "short", day: "numeric", month: "long" })}
                </span>
                {d.reason && <span style={{ fontSize: "0.75rem", color: "#9B8A8F", marginLeft: 8 }}>· {d.reason}</span>}
              </div>
              <button onClick={() => handleRemove(d.date)} style={{ background: "#FEF2F2", border: "none", borderRadius: 8, padding: "5px 10px", color: "#B91C1C", fontSize: "0.75rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                Remover
              </button>
            </div>
          ))}
        </div>
      )}
      <style>{`@media(max-width:600px){ .blocked-grid{ grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}
