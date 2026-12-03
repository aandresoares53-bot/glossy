"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatPhone } from "@/lib/utils";

type Client = {
  id: string; name: string; phone: string; loyaltyPoints?: number;
  _count: { appointments: number };
  appointments: { date: string | Date; service: { name: string } }[];
};
type HistoricoItem = { id: string; date: string; startTime: string; status: string; service: { name: string } };

const emptyForm = { name: "", phone: "", notes: "" };

export default function ClientesClient({ clients: initialClients }: { clients: Client[] }) {
  const router = useRouter();
  const [clients, setClients] = useState(initialClients);
  const [modal, setModal] = useState<"new" | "edit" | null>(null);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [focused, setFocused] = useState<string | null>(null);
  const [historicoModal, setHistoricoModal] = useState<{ client: Client; items: HistoricoItem[] | null } | null>(null);

  async function openHistorico(client: Client) {
    setHistoricoModal({ client, items: null });
    const res = await fetch(`/api/clientes/${client.id}/historico`);
    const data = await res.json();
    setHistoricoModal({ client, items: data });
  }

  async function handleNew(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError("");
    const res = await fetch("/api/clientes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    if (!res.ok) { const d = await res.json(); setError(d.error || "Erro ao cadastrar cliente."); setLoading(false); return; }
    setModal(null); setForm(emptyForm); setLoading(false);
    router.refresh();
  }

  async function handleEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingClient) return;
    setLoading(true); setError("");
    const res = await fetch(`/api/clientes/${editingClient.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    if (!res.ok) { const d = await res.json(); setError(d.error || "Erro ao atualizar."); setLoading(false); return; }
    setModal(null); setEditingClient(null); setForm(emptyForm); setLoading(false);
    router.refresh();
  }

  async function handleDelete(client: Client) {
    if (!confirm(`Excluir "${client.name}"? Esta ação não pode ser desfeita.`)) return;
    await fetch(`/api/clientes/${client.id}`, { method: "DELETE" });
    setClients(c => c.filter(x => x.id !== client.id));
  }

  function openEdit(client: Client) {
    setEditingClient(client);
    setForm({ name: client.name, phone: client.phone, notes: "" });
    setError("");
    setModal("edit");
  }

  const inp = (f: string): React.CSSProperties => ({
    width: "100%", background: "#FBF5F7", borderRadius: 12, padding: "10px 13px",
    fontSize: "0.875rem", color: "#2D2A2B", fontFamily: "inherit", outline: "none",
    border: focused === f ? "1.5px solid #C97B8E" : "1.5px solid #EDD8DC",
    boxShadow: focused === f ? "0 0 0 3px rgba(201,123,142,0.12)" : "none",
    transition: "all 0.2s", boxSizing: "border-box",
  });
  const fp = (f: string) => ({ onFocus: () => setFocused(f), onBlur: () => setFocused(null) });
  const lbl: React.CSSProperties = { display: "block", fontSize: "0.72rem", fontWeight: 700, color: "#7A6870", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 5 };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
        <div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.6rem,4vw,2.2rem)", fontWeight: 700, color: "#2D2A2B", lineHeight: 1.2, marginBottom: 6 }}>
            Clientes
          </h1>
          <p style={{ color: "#9B8A8F", fontSize: "0.9rem" }}>
            {clients.length} cliente{clients.length !== 1 ? "s" : ""} cadastrada{clients.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button onClick={() => { setForm(emptyForm); setError(""); setModal("new"); }} style={{ background: "linear-gradient(135deg, #C97B8E, #A85E72)", color: "white", fontWeight: 700, fontSize: "0.85rem", padding: "10px 18px", borderRadius: 14, border: "none", cursor: "pointer", fontFamily: "inherit", boxShadow: "0 4px 14px rgba(201,123,142,0.3)" }}>
          + Nova cliente
        </button>
      </div>

      {clients.length === 0 ? (
        <div style={{ background: "white", borderRadius: 20, padding: "48px 24px", textAlign: "center", border: "1px solid #F0E0E5", boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>👥</div>
          <p style={{ color: "#9B8A8F", fontSize: "0.875rem" }}>Nenhuma cliente cadastrada ainda.</p>
          <button onClick={() => { setForm(emptyForm); setError(""); setModal("new"); }} style={{ marginTop: 16, background: "linear-gradient(135deg, #C97B8E, #A85E72)", color: "white", fontWeight: 700, fontSize: "0.85rem", padding: "10px 18px", borderRadius: 14, border: "none", cursor: "pointer", fontFamily: "inherit" }}>
            + Nova cliente
          </button>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {clients.map((client) => (
            <div key={client.id} style={{ background: "white", borderRadius: 20, padding: "16px 18px", border: "1px solid #F0E0E5", boxShadow: "0 2px 12px rgba(0,0,0,0.04)", display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 46, height: 46, borderRadius: "50%", background: "linear-gradient(135deg, #FEF0F3, #F9E8EC)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: "#C97B8E", fontSize: "1.1rem", border: "1px solid #EDD8DC", flexShrink: 0 }}>
                {client.name.charAt(0).toUpperCase()}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.95rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{client.name}</div>
                <div style={{ fontSize: "0.78rem", color: "#9B8A8F", marginTop: 2 }}>📱 {formatPhone(client.phone)}</div>
                {client.appointments[0] && (
                  <div style={{ fontSize: "0.73rem", color: "#C0AEB3", marginTop: 3 }}>
                    📅 Último: {client.appointments[0].service.name} · {new Date(String(client.appointments[0].date).split("T")[0] + "T12:00:00").toLocaleDateString("pt-BR")}
                  </div>
                )}
              </div>
              <div style={{ textAlign: "center", flexShrink: 0 }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, color: "#C97B8E", fontSize: "1.3rem", lineHeight: 1 }}>{client._count.appointments}</div>
                <div style={{ fontSize: "0.68rem", color: "#9B8A8F" }}>atend.</div>
                {(client.loyaltyPoints ?? 0) > 0 && (
                  <div style={{ marginTop: 4, fontSize: "0.68rem", background: "#FEF9C3", color: "#854D0E", borderRadius: 6, padding: "2px 6px", fontWeight: 700 }}>
                    ⭐ {client.loyaltyPoints} pts
                  </div>
                )}
              </div>
              <button onClick={() => openHistorico(client)} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 36, height: 36, borderRadius: 10, background: "#FEF0F3", border: "none", cursor: "pointer", fontSize: 16, flexShrink: 0 }} title="Ver histórico">📋</button>
              <button onClick={() => openEdit(client)} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 36, height: 36, borderRadius: 10, background: "#FBF5F7", border: "none", cursor: "pointer", fontSize: 16, flexShrink: 0 }} title="Editar">✏️</button>
              <button onClick={() => handleDelete(client)} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 36, height: 36, borderRadius: 10, background: "#FEF2F2", border: "none", cursor: "pointer", fontSize: 16, flexShrink: 0 }} title="Excluir">🗑</button>
              <a href={`https://wa.me/55${client.phone.replace(/\D/g,"")}`} target="_blank" rel="noopener noreferrer" style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 36, height: 36, borderRadius: 10, background: "#F0FDF4", color: "#15803D", textDecoration: "none", fontSize: 16, flexShrink: 0 }}>💬</a>
            </div>
          ))}
        </div>
      )}

      {/* ── MODAL: Histórico ── */}
      {historicoModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 60, padding: 16 }} className="modal-center" onClick={() => setHistoricoModal(null)}>
          <div style={{ background: "white", borderRadius: 24, padding: "26px 22px", width: "100%", maxWidth: 480, maxHeight: "85vh", overflowY: "auto", fontFamily: "'Plus Jakarta Sans', sans-serif", boxShadow: "0 24px 60px rgba(0,0,0,0.2)" }} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div>
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.2rem", fontWeight: 700, color: "#2D2A2B" }}>Histórico</h2>
                <p style={{ fontSize: "0.78rem", color: "#9B8A8F" }}>{historicoModal.client.name}</p>
              </div>
              <button onClick={() => setHistoricoModal(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#9B8A8F", fontSize: 20 }}>✕</button>
            </div>
            {historicoModal.items === null ? (
              <div style={{ textAlign: "center", padding: "32px 0", color: "#C0AEB3" }}>Carregando...</div>
            ) : historicoModal.items.length === 0 ? (
              <div style={{ textAlign: "center", padding: "32px 0", color: "#C0AEB3", fontSize: "0.875rem" }}>Nenhum atendimento encontrado 🌸</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {historicoModal.items.map(item => {
                  const statusColor: Record<string, string> = { CONFIRMED: "#15803D", PENDING: "#B45309", CANCELLED: "#B91C1C", COMPLETED: "#1D4ED8" };
                  const statusLabel: Record<string, string> = { CONFIRMED: "Confirmado", PENDING: "Pendente", CANCELLED: "Cancelado", COMPLETED: "Concluído" };
                  return (
                    <div key={item.id} style={{ background: "#FBF5F7", borderRadius: 14, padding: "12px 14px", border: "1px solid #EDD8DC" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                        <div>
                          <div style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.9rem" }}>💅 {item.service.name}</div>
                          <div style={{ fontSize: "0.78rem", color: "#9B8A8F", marginTop: 3 }}>
                            📅 {new Date(item.date + "T12:00:00").toLocaleDateString("pt-BR", { weekday: "short", day: "numeric", month: "short", year: "numeric" })} · ⏰ {item.startTime}
                          </div>
                        </div>
                        <span style={{ fontSize: "0.68rem", fontWeight: 700, color: statusColor[item.status] || "#9B8A8F", background: "white", borderRadius: 8, padding: "3px 8px", border: `1px solid ${statusColor[item.status] || "#EDD8DC"}` }}>
                          {statusLabel[item.status] || item.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── MODAL: Nova / Editar cliente ── */}
      {modal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 60, padding: 16 }} className="modal-center">
          <div style={{ background: "white", borderRadius: 24, padding: "26px 22px", width: "100%", maxWidth: 440, maxHeight: "90vh", overflowY: "auto", fontFamily: "'Plus Jakarta Sans', sans-serif", boxShadow: "0 24px 60px rgba(0,0,0,0.2)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.2rem", fontWeight: 700, color: "#2D2A2B" }}>{modal === "edit" ? "Editar cliente" : "Nova cliente"}</h2>
              <button onClick={() => { setModal(null); setEditingClient(null); }} style={{ background: "none", border: "none", cursor: "pointer", color: "#9B8A8F", fontSize: 20 }}>✕</button>
            </div>

            {error && <div style={{ background: "#FFF0F0", border: "1px solid #FFD5D5", color: "#C0392B", borderRadius: 12, padding: "10px 14px", fontSize: "0.85rem", marginBottom: 14 }}>{error}</div>}

            <form onSubmit={modal === "edit" ? handleEdit : handleNew} style={{ display: "flex", flexDirection: "column", gap: 13 }}>
              <div>
                <label style={lbl}>Nome *</label>
                <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} style={inp("name")} {...fp("name")} placeholder="Gabriela Silva" required />
              </div>
              <div>
                <label style={lbl}>WhatsApp *</label>
                <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} style={inp("phone")} {...fp("phone")} placeholder="11999999999" required />
              </div>
              <div>
                <label style={lbl}>Observações</label>
                <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} style={{ ...inp("notes"), resize: "none", height: 70 }} {...fp("notes")} placeholder="Preferências, alergias, histórico..." />
              </div>
              <div style={{ display: "flex", gap: 10, paddingTop: 4 }}>
                <button type="button" onClick={() => { setModal(null); setEditingClient(null); }} style={{ flex: 1, padding: "11px", borderRadius: 12, border: "1.5px solid #EDD8DC", background: "white", color: "#7A6870", fontWeight: 600, fontSize: "0.875rem", cursor: "pointer", fontFamily: "inherit" }}>Cancelar</button>
                <button type="submit" disabled={loading} style={{ flex: 1, padding: "11px", borderRadius: 12, border: "none", background: "linear-gradient(135deg, #C97B8E, #A85E72)", color: "white", fontWeight: 700, fontSize: "0.875rem", cursor: "pointer", fontFamily: "inherit", boxShadow: "0 4px 14px rgba(201,123,142,0.3)" }}>
                  {loading ? "Salvando..." : modal === "edit" ? "Salvar ✓" : "Cadastrar ✓"}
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
