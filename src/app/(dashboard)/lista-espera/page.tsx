"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";

type WaitlistEntry = {
  id: string;
  clientName: string;
  clientPhone: string;
  serviceId: string | null;
  notes: string | null;
  createdAt: string;
};

export default function ListaEsperaPage() {
  const [entries, setEntries] = useState<WaitlistEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ clientName: "", clientPhone: "", notes: "" });
  const [saving, setSaving] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    // Get userId from session
    fetch("/api/auth/session").then(r => r.json()).then(s => {
      if (s?.user?.id) setUserId(s.user.id);
    });
    fetch("/api/waitlist")
      .then(r => r.json())
      .then(data => { if (Array.isArray(data)) setEntries(data); setLoading(false); });
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Remover da lista de espera?")) return;
    await fetch("/api/waitlist", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setEntries(prev => prev.filter(e => e.id !== id));
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!userId) return;
    setSaving(true);
    const res = await fetch("/api/waitlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, clientName: form.clientName, clientPhone: form.clientPhone, notes: form.notes }),
    });
    if (res.ok) {
      const entry = await res.json();
      setEntries(prev => [entry, ...prev]);
      setModal(false);
      setForm({ clientName: "", clientPhone: "", notes: "" });
    }
    setSaving(false);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.6rem,4vw,2.2rem)", fontWeight: 700, color: "#2D2A2B", lineHeight: 1.2, marginBottom: 6 }}>
            Lista de espera
          </h1>
          <p style={{ color: "#9B8A8F", fontSize: "0.9rem" }}>Clientes aguardando disponibilidade</p>
        </div>
        <button
          onClick={() => setModal(true)}
          style={{ background: "linear-gradient(135deg, #C97B8E, #A85E72)", color: "white", fontWeight: 700, fontSize: "0.85rem", padding: "10px 18px", borderRadius: 14, border: "none", cursor: "pointer", fontFamily: "inherit", boxShadow: "0 4px 14px rgba(201,123,142,0.3)" }}
        >
          + Adicionar cliente
        </button>
      </div>

      {loading && <p style={{ color: "#9B8A8F", fontSize: "0.9rem" }}>Carregando...</p>}

      {!loading && entries.length === 0 && (
        <div style={{ background: "white", borderRadius: 20, padding: "40px 24px", textAlign: "center", border: "1px solid #F0E0E5", boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>⏳</div>
          <p style={{ color: "#9B8A8F", fontSize: "0.9rem" }}>Nenhuma cliente na lista de espera.</p>
          <p style={{ color: "#C0AEB3", fontSize: "0.8rem", marginTop: 6 }}>Clientes também entram na lista pela página de agendamento quando não há horários disponíveis.</p>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {entries.map(entry => (
          <div key={entry.id} style={{ background: "white", borderRadius: 20, padding: "16px 18px", border: "1px solid #F0E0E5", boxShadow: "0 2px 12px rgba(0,0,0,0.04)", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <div style={{ width: 42, height: 42, borderRadius: "50%", background: "linear-gradient(135deg, #FEF0F3, #F9E8EC)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: "#C97B8E", fontSize: "1rem", border: "1px solid #EDD8DC", flexShrink: 0 }}>
                {entry.clientName.charAt(0).toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.95rem" }}>{entry.clientName}</div>
                <div style={{ fontSize: "0.78rem", color: "#9B8A8F", marginTop: 2 }}>📱 {entry.clientPhone}</div>
                {entry.notes && <div style={{ fontSize: "0.75rem", color: "#C0AEB3", marginTop: 2 }}>{entry.notes}</div>}
                <div style={{ fontSize: "0.72rem", color: "#C0AEB3", marginTop: 3 }}>
                  {new Date(entry.createdAt).toLocaleDateString("pt-BR", { day: "numeric", month: "short", year: "numeric" })}
                </div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <a
                href={`https://wa.me/55${entry.clientPhone.replace(/\D/g, "")}?text=${encodeURIComponent(`Olá ${entry.clientName}! Temos um horário disponível para você. Deseja agendar? 💅`)}`}
                target="_blank" rel="noopener noreferrer"
                style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "8px 12px", borderRadius: 10, background: "#F0FDF4", color: "#15803D", textDecoration: "none", fontSize: "0.9rem", border: "1px solid #BBF7D0" }}
                title="Avisar pelo WhatsApp"
              >
                💬
              </a>
              <button
                onClick={() => handleDelete(entry.id)}
                style={{ padding: "8px 12px", borderRadius: 10, border: "none", background: "#FEF2F2", color: "#B91C1C", fontSize: "0.9rem", cursor: "pointer" }}
                title="Remover"
              >
                🗑
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add modal */}
      {modal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(45,42,43,0.5)", backdropFilter: "blur(4px)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}
          onClick={e => { if (e.target === e.currentTarget) setModal(false); }}>
          <div style={{ background: "white", borderRadius: 24, padding: "28px 24px", width: "100%", maxWidth: 420, boxShadow: "0 24px 48px rgba(0,0,0,0.15)" }}>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.3rem", fontWeight: 700, color: "#2D2A2B", marginBottom: 20 }}>Adicionar à lista de espera</h2>
            <form onSubmit={handleAdd} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#7A6870", textTransform: "uppercase", letterSpacing: "0.5px" }}>Nome *</label>
                <input
                  value={form.clientName}
                  onChange={e => setForm(f => ({...f, clientName: e.target.value}))}
                  required
                  placeholder="Nome da cliente"
                  style={{ width: "100%", marginTop: 6, padding: "10px 14px", borderRadius: 12, border: "1.5px solid #EDD8DC", fontFamily: "inherit", fontSize: "0.9rem", outline: "none", boxSizing: "border-box" }}
                />
              </div>
              <div>
                <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#7A6870", textTransform: "uppercase", letterSpacing: "0.5px" }}>Telefone *</label>
                <input
                  value={form.clientPhone}
                  onChange={e => setForm(f => ({...f, clientPhone: e.target.value}))}
                  required
                  placeholder="(11) 99999-9999"
                  style={{ width: "100%", marginTop: 6, padding: "10px 14px", borderRadius: 12, border: "1.5px solid #EDD8DC", fontFamily: "inherit", fontSize: "0.9rem", outline: "none", boxSizing: "border-box" }}
                />
              </div>
              <div>
                <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#7A6870", textTransform: "uppercase", letterSpacing: "0.5px" }}>Observações</label>
                <textarea
                  value={form.notes}
                  onChange={e => setForm(f => ({...f, notes: e.target.value}))}
                  placeholder="Serviço desejado, preferências..."
                  rows={3}
                  style={{ width: "100%", marginTop: 6, padding: "10px 14px", borderRadius: 12, border: "1.5px solid #EDD8DC", fontFamily: "inherit", fontSize: "0.9rem", outline: "none", resize: "vertical", boxSizing: "border-box" }}
                />
              </div>
              <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
                <button type="button" onClick={() => setModal(false)}
                  style={{ flex: 1, padding: "11px", borderRadius: 12, border: "1.5px solid #EDD8DC", background: "white", color: "#7A6870", fontWeight: 600, fontFamily: "inherit", cursor: "pointer" }}>
                  Cancelar
                </button>
                <button type="submit" disabled={saving}
                  style={{ flex: 2, padding: "11px", borderRadius: 12, border: "none", background: "linear-gradient(135deg, #C97B8E, #A85E72)", color: "white", fontWeight: 700, fontFamily: "inherit", cursor: saving ? "not-allowed" : "pointer", opacity: saving ? 0.7 : 1 }}>
                  {saving ? "Salvando..." : "Adicionar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
