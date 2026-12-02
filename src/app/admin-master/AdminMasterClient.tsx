"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type User = {
  id: string; name: string; email: string; studioName: string | null;
  phone: string | null; pixKey: string | null; slug: string | null;
  subscriptionStatus: string; trialEndsAt: string | null;
  nextBillingDate: string | null; lastPaymentDate: string | null;
  createdAt: string;
  _count: { appointments: number; services: number; clients: number };
};
type Appointment = {
  id: string; clientName: string; clientPhone: string; date: string;
  startTime: string; endTime: string; status: string; price: number;
  service: { name: string }; user: { name: string; studioName: string | null };
};
type Service = {
  id: string; name: string; price: number; duration: number; active: boolean;
  user: { name: string; studioName: string | null };
};
type Client = {
  id: string; name: string; phone: string; notes: string | null; createdAt: string;
  user: { name: string; studioName: string | null };
  _count: { appointments: number };
};
type PendingPayment = {
  id: string; userId: string; txId: string; amount: number; status: string;
  createdAt: string; userName: string; userEmail: string; studioName: string | null;
};

const STATUS_SUB: Record<string, { bg: string; color: string; label: string }> = {
  TRIAL:   { bg: "#EFF6FF", color: "#1D4ED8", label: "Trial" },
  ACTIVE:  { bg: "#F0FDF4", color: "#15803D", label: "Ativa" },
  BLOCKED: { bg: "#FEF2F2", color: "#B91C1C", label: "Bloqueada" },
};
const STATUS_APT: Record<string, { bg: string; color: string; label: string }> = {
  PENDING:   { bg: "#FFFBEB", color: "#B45309", label: "Pendente" },
  CONFIRMED: { bg: "#F0FDF4", color: "#15803D", label: "Confirmado" },
  COMPLETED: { bg: "#EFF6FF", color: "#1D4ED8", label: "Concluído" },
  CANCELLED: { bg: "#FEF2F2", color: "#B91C1C", label: "Cancelado" },
};

function pill(cfg: { bg: string; color: string; label: string }) {
  return <span style={{ fontSize: "0.68rem", fontWeight: 700, padding: "2px 8px", borderRadius: 100, background: cfg.bg, color: cfg.color }}>{cfg.label}</span>;
}

function EditModal({ title, fields, values, onChange, onSave, onClose, saving }: {
  title: string;
  fields: { key: string; label: string; type?: string; options?: { value: string; label: string }[] }[];
  values: Record<string, string>;
  onChange: (key: string, val: string) => void;
  onSave: () => void;
  onClose: () => void;
  saving: boolean;
}) {
  const inp: React.CSSProperties = { width: "100%", padding: "9px 12px", borderRadius: 10, border: "1.5px solid #EDD8DC", fontFamily: "inherit", fontSize: "0.875rem", outline: "none", boxSizing: "border-box", background: "#FBF5F7" };
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(45,42,43,0.55)", backdropFilter: "blur(4px)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{ background: "white", borderRadius: 20, padding: "24px", width: "100%", maxWidth: 480, boxShadow: "0 24px 48px rgba(0,0,0,0.15)", maxHeight: "90vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.2rem", fontWeight: 700, color: "#2D2A2B" }}>{title}</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 20, color: "#9B8A8F" }}>✕</button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {fields.map(f => (
            <div key={f.key}>
              <label style={{ display: "block", fontSize: "0.72rem", fontWeight: 700, color: "#7A6870", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 5 }}>{f.label}</label>
              {f.options ? (
                <select value={values[f.key] ?? ""} onChange={e => onChange(f.key, e.target.value)} style={{ ...inp, cursor: "pointer" }}>
                  {f.options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              ) : (
                <input type={f.type || "text"} value={values[f.key] ?? ""} onChange={e => onChange(f.key, e.target.value)} style={inp} />
              )}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
          <button onClick={onClose} style={{ flex: 1, padding: "10px", borderRadius: 12, border: "1.5px solid #EDD8DC", background: "white", color: "#7A6870", fontWeight: 600, fontFamily: "inherit", cursor: "pointer" }}>Cancelar</button>
          <button onClick={onSave} disabled={saving} style={{ flex: 2, padding: "10px", borderRadius: 12, border: "none", background: "linear-gradient(135deg, #C97B8E, #A85E72)", color: "white", fontWeight: 700, fontFamily: "inherit", cursor: saving ? "not-allowed" : "pointer", opacity: saving ? 0.7 : 1 }}>
            {saving ? "Salvando..." : "Salvar"}
          </button>
        </div>
      </div>
    </div>
  );
}

type TabType = "profissionais" | "agendamentos" | "servicos" | "clientes";

export default function AdminMasterClient({ users: initialUsers, appointments: initialApts, services: initialServices, clients: initialClients, pendingPayments = [] }: {
  users: User[]; appointments: Appointment[]; services: Service[]; clients: Client[]; pendingPayments?: PendingPayment[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<TabType>("profissionais");
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [approved, setApproved] = useState<Set<string>>(new Set());

  // Local state for optimistic updates
  const [users, setUsers] = useState(initialUsers);
  const [apts, setApts] = useState(initialApts);
  const [svcs, setSvcs] = useState(initialServices);
  const [clients, setClients] = useState(initialClients);

  // Edit modal state
  const [editModal, setEditModal] = useState<{ type: TabType; id: string; values: Record<string, string> } | null>(null);

  const s = search.toLowerCase();

  const filteredUsers = users.filter(u => u.name.toLowerCase().includes(s) || u.email.toLowerCase().includes(s) || (u.studioName || "").toLowerCase().includes(s));
  const filteredApts = apts.filter(a => a.clientName.toLowerCase().includes(s) || a.service.name.toLowerCase().includes(s) || (a.user.studioName || a.user.name).toLowerCase().includes(s));
  const filteredSvcs = svcs.filter(sv => sv.name.toLowerCase().includes(s) || (sv.user.studioName || sv.user.name).toLowerCase().includes(s));
  const filteredClients = clients.filter(c => c.name.toLowerCase().includes(s) || c.phone.includes(s) || (c.user.studioName || c.user.name).toLowerCase().includes(s));

  const visiblePayments = pendingPayments.filter(p => !approved.has(p.id));

  async function approvePayment(userId: string, paymentId?: string) {
    await fetch("/api/admin/approve-payment", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userId }) });
    if (paymentId) setApproved(prev => new Set(prev).add(paymentId));
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, subscriptionStatus: "ACTIVE" } : u));
    router.refresh();
  }

  async function handleDelete(type: TabType, id: string) {
    const labels: Record<TabType, string> = { profissionais: "profissional", agendamentos: "agendamento", servicos: "serviço", clientes: "cliente" };
    if (!confirm(`Excluir este ${labels[type]}? Esta ação não pode ser desfeita.`)) return;
    const paths: Record<TabType, string> = { profissionais: "users", agendamentos: "appointments", servicos: "services", clientes: "clients" };
    const res = await fetch(`/api/admin/${paths[type]}/${id}`, { method: "DELETE" });
    if (res.ok) {
      if (type === "profissionais") setUsers(prev => prev.filter(u => u.id !== id));
      if (type === "agendamentos") setApts(prev => prev.filter(a => a.id !== id));
      if (type === "servicos") setSvcs(prev => prev.filter(s => s.id !== id));
      if (type === "clientes") setClients(prev => prev.filter(c => c.id !== id));
    }
  }

  function openEdit(type: TabType, item: User | Appointment | Service | Client) {
    let values: Record<string, string> = {};
    if (type === "profissionais") {
      const u = item as User;
      values = { name: u.name, email: u.email, studioName: u.studioName || "", phone: u.phone || "", pixKey: u.pixKey || "", slug: u.slug || "", subscriptionStatus: u.subscriptionStatus, trialEndsAt: u.trialEndsAt ? u.trialEndsAt.split("T")[0] : "", nextBillingDate: u.nextBillingDate ? u.nextBillingDate.split("T")[0] : "" };
    } else if (type === "agendamentos") {
      const a = item as Appointment;
      values = { clientName: a.clientName, clientPhone: a.clientPhone, status: a.status, price: String(a.price) };
    } else if (type === "servicos") {
      const sv = item as Service;
      values = { name: sv.name, price: String(sv.price), duration: String(sv.duration), active: String(sv.active) };
    } else if (type === "clientes") {
      const c = item as Client;
      values = { name: c.name, phone: c.phone, notes: c.notes || "" };
    }
    setEditModal({ type, id: item.id, values });
  }

  async function handleSaveEdit() {
    if (!editModal) return;
    setSaving(true);
    const { type, id, values } = editModal;
    const paths: Record<TabType, string> = { profissionais: "users", agendamentos: "appointments", servicos: "services", clientes: "clients" };
    const res = await fetch(`/api/admin/${paths[type]}/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
    if (res.ok) {
      if (type === "profissionais") setUsers(prev => prev.map(u => u.id === id ? { ...u, ...values } : u));
      if (type === "agendamentos") setApts(prev => prev.map(a => a.id === id ? { ...a, ...values, price: Number(values.price) } : a));
      if (type === "servicos") setSvcs(prev => prev.map(s => s.id === id ? { ...s, ...values, price: Number(values.price), duration: Number(values.duration), active: values.active === "true" } : s));
      if (type === "clientes") setClients(prev => prev.map(c => c.id === id ? { ...c, ...values } : c));
      setEditModal(null);
    }
    setSaving(false);
  }

  const tabStyle = (t: TabType): React.CSSProperties => ({
    padding: "9px 18px", borderRadius: 12, border: "none", cursor: "pointer", fontFamily: "inherit",
    fontWeight: tab === t ? 700 : 500, fontSize: "0.85rem",
    background: tab === t ? "linear-gradient(135deg, #C97B8E, #A85E72)" : "white",
    color: tab === t ? "white" : "#7A6870",
    boxShadow: tab === t ? "0 4px 14px rgba(201,123,142,0.3)" : "none",
    border: tab === t ? "none" : "1.5px solid #EDD8DC" as unknown as "none",
  });

  const counts: Record<TabType, number> = { profissionais: filteredUsers.length, agendamentos: filteredApts.length, servicos: filteredSvcs.length, clientes: filteredClients.length };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Pending payments */}
      {visiblePayments.length > 0 && (
        <div style={{ background: "white", borderRadius: 20, border: "2px solid #EDD8DC", overflow: "hidden" }}>
          <div style={{ background: "linear-gradient(135deg, #FEF0F3, #F9E8EC)", padding: "14px 20px", borderBottom: "1px solid #EDD8DC", display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 20 }}>⚠️</span>
            <h2 style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.95rem" }}>Pagamentos pendentes ({visiblePayments.length})</h2>
          </div>
          <div style={{ padding: "14px 20px", display: "flex", flexDirection: "column", gap: 10 }}>
            {visiblePayments.map(pr => (
              <div key={pr.id} style={{ background: "#FBF5F7", borderRadius: 12, padding: "12px 16px", border: "1px solid #EDD8DC", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                <div>
                  <div style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.9rem" }}>{pr.studioName || pr.userName}</div>
                  <div style={{ fontSize: "0.75rem", color: "#9B8A8F" }}>{pr.userEmail} · R$ {Number(pr.amount).toFixed(2).replace(".", ",")}</div>
                </div>
                <button onClick={() => approvePayment(pr.userId, pr.id)}
                  style={{ background: "linear-gradient(135deg, #15803D, #166534)", color: "white", border: "none", borderRadius: 10, padding: "9px 16px", fontWeight: 700, fontSize: "0.82rem", cursor: "pointer", fontFamily: "inherit" }}>
                  ✓ Confirmar +30 dias
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {(["profissionais", "agendamentos", "servicos", "clientes"] as TabType[]).map(t => (
          <button key={t} onClick={() => { setTab(t); setSearch(""); }} style={tabStyle(t)}>
            {t === "profissionais" ? "👩‍💼" : t === "agendamentos" ? "📅" : t === "servicos" ? "💅" : "👥"} {t.charAt(0).toUpperCase() + t.slice(1)} ({counts[t]})
          </button>
        ))}
      </div>

      {/* Search */}
      <div>
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Buscar..."
          style={{ width: "100%", padding: "11px 16px", borderRadius: 14, border: "1.5px solid #EDD8DC", fontFamily: "inherit", fontSize: "0.875rem", outline: "none", background: "white", boxSizing: "border-box" }} />
      </div>

      {/* ── Profissionais ── */}
      {tab === "profissionais" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {filteredUsers.map(u => {
            const st = STATUS_SUB[u.subscriptionStatus] || STATUS_SUB.BLOCKED;
            return (
              <div key={u.id} style={{ background: "white", borderRadius: 16, padding: "14px 16px", border: "1px solid #F0E0E5", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <div style={{ width: 40, height: 40, borderRadius: "50%", background: "linear-gradient(135deg, #FEF0F3, #F9E8EC)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: "#C97B8E", fontSize: "0.95rem", border: "1px solid #EDD8DC", flexShrink: 0 }}>
                    {(u.studioName || u.name).charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.9rem" }}>{u.studioName || u.name}</div>
                    <div style={{ fontSize: "0.75rem", color: "#9B8A8F" }}>{u.email} · 📅{u._count.appointments} 💅{u._count.services} 👥{u._count.clients}</div>
                    <div style={{ marginTop: 4, display: "flex", gap: 6 }}>{pill(st)}</div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                  <button onClick={() => approvePayment(u.id)} style={{ padding: "7px 12px", borderRadius: 10, border: "none", background: "#F0FDF4", color: "#15803D", fontWeight: 700, fontSize: "0.75rem", cursor: "pointer", fontFamily: "inherit" }}>+30d</button>
                  {u.slug && <a href={`/agenda/${u.slug}`} target="_blank" rel="noopener noreferrer" style={{ padding: "7px 12px", borderRadius: 10, border: "1.5px solid #EDD8DC", background: "white", color: "#7A6870", fontWeight: 600, fontSize: "0.75rem", textDecoration: "none" }}>🔗</a>}
                  <button onClick={() => openEdit("profissionais", u)} style={{ padding: "7px 12px", borderRadius: 10, border: "none", background: "#EFF6FF", color: "#1D4ED8", fontWeight: 700, fontSize: "0.75rem", cursor: "pointer", fontFamily: "inherit" }}>✏️ Editar</button>
                  <button onClick={() => handleDelete("profissionais", u.id)} style={{ padding: "7px 12px", borderRadius: 10, border: "none", background: "#FEF2F2", color: "#B91C1C", fontWeight: 700, fontSize: "0.75rem", cursor: "pointer", fontFamily: "inherit" }}>🗑</button>
                </div>
              </div>
            );
          })}
          {filteredUsers.length === 0 && <p style={{ textAlign: "center", color: "#9B8A8F", padding: "32px 0" }}>Nenhuma profissional encontrada.</p>}
        </div>
      )}

      {/* ── Agendamentos ── */}
      {tab === "agendamentos" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {filteredApts.map(a => {
            const st = STATUS_APT[a.status] || STATUS_APT.PENDING;
            return (
              <div key={a.id} style={{ background: "white", borderRadius: 16, padding: "14px 16px", border: "1px solid #F0E0E5", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                <div>
                  <div style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.9rem" }}>{a.clientName}</div>
                  <div style={{ fontSize: "0.75rem", color: "#9B8A8F" }}>
                    {a.service.name} · {new Date(a.date).toLocaleDateString("pt-BR")} {a.startTime}
                    {" "}· {a.user.studioName || a.user.name}
                  </div>
                  <div style={{ marginTop: 4, display: "flex", gap: 6, alignItems: "center" }}>
                    {pill(st)}
                    <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#C97B8E" }}>R$ {a.price.toFixed(2).replace(".", ",")}</span>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                  <button onClick={() => openEdit("agendamentos", a)} style={{ padding: "7px 12px", borderRadius: 10, border: "none", background: "#EFF6FF", color: "#1D4ED8", fontWeight: 700, fontSize: "0.75rem", cursor: "pointer", fontFamily: "inherit" }}>✏️ Editar</button>
                  <button onClick={() => handleDelete("agendamentos", a.id)} style={{ padding: "7px 12px", borderRadius: 10, border: "none", background: "#FEF2F2", color: "#B91C1C", fontWeight: 700, fontSize: "0.75rem", cursor: "pointer", fontFamily: "inherit" }}>🗑</button>
                </div>
              </div>
            );
          })}
          {filteredApts.length === 0 && <p style={{ textAlign: "center", color: "#9B8A8F", padding: "32px 0" }}>Nenhum agendamento encontrado.</p>}
        </div>
      )}

      {/* ── Serviços ── */}
      {tab === "servicos" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {filteredSvcs.map(sv => (
            <div key={sv.id} style={{ background: "white", borderRadius: 16, padding: "14px 16px", border: "1px solid #F0E0E5", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
              <div>
                <div style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.9rem" }}>{sv.name}</div>
                <div style={{ fontSize: "0.75rem", color: "#9B8A8F" }}>
                  {sv.user.studioName || sv.user.name} · {sv.duration}min
                </div>
                <div style={{ marginTop: 4, display: "flex", gap: 6, alignItems: "center" }}>
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#C97B8E" }}>R$ {sv.price.toFixed(2).replace(".", ",")}</span>
                  {!sv.active && <span style={{ fontSize: "0.68rem", fontWeight: 700, padding: "2px 8px", borderRadius: 100, background: "#F3F4F6", color: "#6B7280" }}>Inativo</span>}
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                <button onClick={() => openEdit("servicos", sv)} style={{ padding: "7px 12px", borderRadius: 10, border: "none", background: "#EFF6FF", color: "#1D4ED8", fontWeight: 700, fontSize: "0.75rem", cursor: "pointer", fontFamily: "inherit" }}>✏️ Editar</button>
                <button onClick={() => handleDelete("servicos", sv.id)} style={{ padding: "7px 12px", borderRadius: 10, border: "none", background: "#FEF2F2", color: "#B91C1C", fontWeight: 700, fontSize: "0.75rem", cursor: "pointer", fontFamily: "inherit" }}>🗑</button>
              </div>
            </div>
          ))}
          {filteredSvcs.length === 0 && <p style={{ textAlign: "center", color: "#9B8A8F", padding: "32px 0" }}>Nenhum serviço encontrado.</p>}
        </div>
      )}

      {/* ── Clientes ── */}
      {tab === "clientes" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {filteredClients.map(c => (
            <div key={c.id} style={{ background: "white", borderRadius: 16, padding: "14px 16px", border: "1px solid #F0E0E5", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
              <div>
                <div style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.9rem" }}>{c.name}</div>
                <div style={{ fontSize: "0.75rem", color: "#9B8A8F" }}>
                  {c.phone} · {c.user.studioName || c.user.name} · {c._count.appointments} agendamento{c._count.appointments !== 1 ? "s" : ""}
                </div>
                {c.notes && <div style={{ fontSize: "0.72rem", color: "#C0AEB3", marginTop: 2 }}>{c.notes}</div>}
              </div>
              <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                <button onClick={() => openEdit("clientes", c)} style={{ padding: "7px 12px", borderRadius: 10, border: "none", background: "#EFF6FF", color: "#1D4ED8", fontWeight: 700, fontSize: "0.75rem", cursor: "pointer", fontFamily: "inherit" }}>✏️ Editar</button>
                <button onClick={() => handleDelete("clientes", c.id)} style={{ padding: "7px 12px", borderRadius: 10, border: "none", background: "#FEF2F2", color: "#B91C1C", fontWeight: 700, fontSize: "0.75rem", cursor: "pointer", fontFamily: "inherit" }}>🗑</button>
              </div>
            </div>
          ))}
          {filteredClients.length === 0 && <p style={{ textAlign: "center", color: "#9B8A8F", padding: "32px 0" }}>Nenhum cliente encontrado.</p>}
        </div>
      )}

      {/* Edit Modal */}
      {editModal && editModal.type === "profissionais" && (
        <EditModal title="Editar Profissional" saving={saving} onClose={() => setEditModal(null)} onSave={handleSaveEdit}
          values={editModal.values} onChange={(k, v) => setEditModal(prev => prev ? { ...prev, values: { ...prev.values, [k]: v } } : null)}
          fields={[
            { key: "name", label: "Nome" },
            { key: "email", label: "E-mail", type: "email" },
            { key: "studioName", label: "Nome do estúdio" },
            { key: "phone", label: "WhatsApp" },
            { key: "pixKey", label: "Chave PIX" },
            { key: "slug", label: "Slug (URL)" },
            { key: "subscriptionStatus", label: "Status", options: [{ value: "TRIAL", label: "Trial" }, { value: "ACTIVE", label: "Ativa" }, { value: "BLOCKED", label: "Bloqueada" }] },
            { key: "trialEndsAt", label: "Fim do trial", type: "date" },
            { key: "nextBillingDate", label: "Próximo vencimento", type: "date" },
          ]}
        />
      )}
      {editModal && editModal.type === "agendamentos" && (
        <EditModal title="Editar Agendamento" saving={saving} onClose={() => setEditModal(null)} onSave={handleSaveEdit}
          values={editModal.values} onChange={(k, v) => setEditModal(prev => prev ? { ...prev, values: { ...prev.values, [k]: v } } : null)}
          fields={[
            { key: "clientName", label: "Nome do cliente" },
            { key: "clientPhone", label: "Telefone" },
            { key: "price", label: "Valor (R$)", type: "number" },
            { key: "status", label: "Status", options: [{ value: "PENDING", label: "Pendente" }, { value: "CONFIRMED", label: "Confirmado" }, { value: "COMPLETED", label: "Concluído" }, { value: "CANCELLED", label: "Cancelado" }] },
          ]}
        />
      )}
      {editModal && editModal.type === "servicos" && (
        <EditModal title="Editar Serviço" saving={saving} onClose={() => setEditModal(null)} onSave={handleSaveEdit}
          values={editModal.values} onChange={(k, v) => setEditModal(prev => prev ? { ...prev, values: { ...prev.values, [k]: v } } : null)}
          fields={[
            { key: "name", label: "Nome" },
            { key: "price", label: "Preço (R$)", type: "number" },
            { key: "duration", label: "Duração (min)", type: "number" },
            { key: "active", label: "Status", options: [{ value: "true", label: "Ativo" }, { value: "false", label: "Inativo" }] },
          ]}
        />
      )}
      {editModal && editModal.type === "clientes" && (
        <EditModal title="Editar Cliente" saving={saving} onClose={() => setEditModal(null)} onSave={handleSaveEdit}
          values={editModal.values} onChange={(k, v) => setEditModal(prev => prev ? { ...prev, values: { ...prev.values, [k]: v } } : null)}
          fields={[
            { key: "name", label: "Nome" },
            { key: "phone", label: "Telefone" },
            { key: "notes", label: "Observações" },
          ]}
        />
      )}
    </div>
  );
}
