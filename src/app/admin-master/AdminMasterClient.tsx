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

const STATUS_CONFIG = {
  TRIAL: { label: "Trial", class: "bg-blue-50 text-blue-700", icon: Clock },
  ACTIVE: { label: "Ativa", class: "bg-green-50 text-green-700", icon: CheckCircle },
  BLOCKED: { label: "Bloqueada", class: "bg-red-50 text-red-700", icon: XCircle },
};

export default function AdminMasterClient({ users }: { users: User[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  async function approvePayment(userId: string) {
    setLoading(userId);
    await fetch("/api/admin/approve-payment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    setLoading(null);
    router.refresh();
  }

  return (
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
  );
}
