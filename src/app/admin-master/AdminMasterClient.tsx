"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatCurrency } from "@/lib/utils";
import { CheckCircle, XCircle, Clock, ExternalLink } from "lucide-react";

type User = {
  id: string;
  name: string;
  email: string;
  studioName: string | null;
  subscriptionStatus: string;
  trialEndsAt: Date | string | null;
  nextBillingDate: Date | string | null;
  lastPaymentDate: Date | string | null;
  createdAt: Date | string;
  slug: string | null;
  _count: { appointments: number };
};

type PendingPayment = {
  id: string;
  userId: string;
  txId: string;
  amount: number;
  status: string;
  createdAt: string;
  userName: string;
  userEmail: string;
  studioName: string | null;
};

const STATUS_CONFIG = {
  TRIAL: { label: "Trial", class: "bg-blue-50 text-blue-700", icon: Clock },
  ACTIVE: { label: "Ativa", class: "bg-green-50 text-green-700", icon: CheckCircle },
  BLOCKED: { label: "Bloqueada", class: "bg-red-50 text-red-700", icon: XCircle },
};

export default function AdminMasterClient({ users, pendingPayments = [] }: { users: User[]; pendingPayments?: PendingPayment[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [approved, setApproved] = useState<Set<string>>(new Set());

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  async function approvePayment(userId: string, paymentId?: string) {
    setLoading(userId);
    await fetch("/api/admin/approve-payment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    setLoading(null);
    if (paymentId) setApproved((prev) => new Set(prev).add(paymentId));
    router.refresh();
  }

  const visiblePayments = pendingPayments.filter((p) => !approved.has(p.id));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* ── Pagamentos pendentes ── */}
      {visiblePayments.length > 0 && (
        <div style={{ background: "white", borderRadius: 20, border: "2px solid #EDD8DC", overflow: "hidden", boxShadow: "0 4px 20px rgba(201,123,142,0.1)" }}>
          <div style={{ background: "linear-gradient(135deg, #FEF0F3, #F9E8EC)", padding: "16px 20px", borderBottom: "1px solid #EDD8DC", display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 20 }}>⚠️</span>
            <div>
              <h2 style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.95rem" }}>Pagamentos aguardando confirmação</h2>
              <p style={{ fontSize: "0.75rem", color: "#9B8A8F", marginTop: 2 }}>{visiblePayments.length} pagamento{visiblePayments.length !== 1 ? "s" : ""} pendente{visiblePayments.length !== 1 ? "s" : ""}</p>
            </div>
          </div>
          <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
            {visiblePayments.map((pr) => (
              <div key={pr.id} style={{ background: "#FBF5F7", borderRadius: 14, padding: "14px 16px", border: "1px solid #EDD8DC", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                <div style={{ flex: 1, minWidth: 160 }}>
                  <div style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.9rem" }}>{pr.studioName || pr.userName}</div>
                  <div style={{ fontSize: "0.75rem", color: "#9B8A8F", marginTop: 2 }}>{pr.userEmail}</div>
                  <div style={{ display: "flex", gap: 10, marginTop: 6, flexWrap: "wrap" }}>
                    <span style={{ fontSize: "0.72rem", background: "#F0FDF4", color: "#15803D", padding: "2px 8px", borderRadius: 100, fontWeight: 700 }}>
                      R$ {Number(pr.amount).toFixed(2).replace(".", ",")}
                    </span>
                    <span style={{ fontSize: "0.72rem", background: pr.status === "AWAITING_CONFIRMATION" ? "#FFFBEB" : "#F3F4F6", color: pr.status === "AWAITING_CONFIRMATION" ? "#B45309" : "#6B7280", padding: "2px 8px", borderRadius: 100, fontWeight: 600 }}>
                      {pr.status === "AWAITING_CONFIRMATION" ? "Comprovante enviado" : "Aguardando"}
                    </span>
                    <span style={{ fontSize: "0.68rem", color: "#C0AEB3" }}>
                      {new Date(pr.createdAt).toLocaleDateString("pt-BR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                  <div style={{ fontSize: "0.68rem", color: "#C0AEB3", marginTop: 4, fontFamily: "monospace" }}>TxID: {pr.txId}</div>
                </div>
                <button
                  onClick={() => approvePayment(pr.userId, pr.id)}
                  disabled={loading === pr.userId}
                  style={{ background: loading === pr.userId ? "#EDD8DC" : "linear-gradient(135deg, #15803D, #166534)", color: "white", border: "none", borderRadius: 12, padding: "10px 18px", fontWeight: 700, fontSize: "0.85rem", cursor: loading === pr.userId ? "not-allowed" : "pointer", fontFamily: "inherit", whiteSpace: "nowrap", boxShadow: loading === pr.userId ? "none" : "0 4px 14px rgba(21,128,61,0.3)", transition: "all 0.2s", flexShrink: 0 }}>
                  {loading === pr.userId ? "Confirmando..." : "✓ Confirmar +30 dias"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {visiblePayments.length === 0 && pendingPayments.length > 0 && (
        <div style={{ background: "#F0FDF4", borderRadius: 16, padding: "16px 20px", border: "1px solid #BBF7D0", display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 20 }}>✅</span>
          <p style={{ color: "#15803D", fontWeight: 600, fontSize: "0.9rem" }}>Todos os pagamentos confirmados!</p>
        </div>
      )}

    <div className="card-glossy overflow-hidden">
      <div className="p-4 border-b border-[#F3E5E8]">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-glossy"
          placeholder="Buscar por nome ou e-mail..."
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#FDF8F6] border-b border-[#F3E5E8]">
              <th className="text-left px-4 py-3 text-xs font-semibold text-[#9B8A8F]">Profissional</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-[#9B8A8F]">Status</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-[#9B8A8F]">Vencimento</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-[#9B8A8F]">Agend.</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-[#9B8A8F]">Ações</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((user) => {
              const statusConfig = STATUS_CONFIG[user.subscriptionStatus as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.BLOCKED;
              const StatusIcon = statusConfig.icon;
              const expiryDate = user.subscriptionStatus === "TRIAL" ? user.trialEndsAt : user.nextBillingDate;

              return (
                <tr key={user.id} className="border-b border-[#F3E5E8] hover:bg-[#FDF8F6] transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#2D2A2B]">{user.studioName || user.name}</p>
                    <p className="text-xs text-[#9B8A8F]">{user.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${statusConfig.class}`}>
                      <StatusIcon size={11} />
                      {statusConfig.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#9B8A8F]">
                    {expiryDate ? new Date(expiryDate).toLocaleDateString("pt-BR") : "–"}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#2D2A2B] font-medium">
                    {user._count.appointments}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => approvePayment(user.id)}
                        disabled={loading === user.id}
                        className="btn-primary text-xs py-1.5 px-3 disabled:opacity-50"
                      >
                        {loading === user.id ? "..." : "+30 dias"}
                      </button>
                      {user.slug && (
                        <a
                          href={`/agenda/${user.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1"
                        >
                          <ExternalLink size={11} />
                          Agenda
                        </a>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <p className="text-center text-[#9B8A8F] py-8">Nenhuma profissional encontrada.</p>
        )}
      </div>
    </div>
    </div>
  );
}
