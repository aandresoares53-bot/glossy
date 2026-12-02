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

  useEffect(() => {
    fetch("/api/waitlist")
      .then(r => r.json())
      .then(data => { setEntries(data); setLoading(false); });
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

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.6rem,4vw,2.2rem)", fontWeight: 700, color: "#2D2A2B", lineHeight: 1.2, marginBottom: 6 }}>
          Lista de espera
        </h1>
        <p style={{ color: "#9B8A8F", fontSize: "0.9rem" }}>Clientes aguardando disponibilidade</p>
      </div>

      {loading && <p style={{ color: "#9B8A8F", fontSize: "0.9rem" }}>Carregando...</p>}

      {!loading && entries.length === 0 && (
        <div style={{ background: "white", borderRadius: 20, padding: "40px 24px", textAlign: "center", border: "1px solid #F0E0E5", boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>⏳</div>
          <p style={{ color: "#9B8A8F", fontSize: "0.9rem" }}>Nenhuma cliente na lista de espera.</p>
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
    </div>
  );
}
