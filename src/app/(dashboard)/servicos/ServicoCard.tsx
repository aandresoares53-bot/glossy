"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatCurrency } from "@/lib/utils";
import ServicoForm from "./ServicoForm";

export default function ServicoCard({ service }: {
  service: { id: string; name: string; description: string | null; price: number; duration: number; active: boolean };
}) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!confirm(`Excluir "${service.name}"?`)) return;
    setDeleting(true);
    await fetch(`/api/services/${service.id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div style={{
      background: "white", borderRadius: 20, padding: "18px",
      border: "1px solid #F0E0E5",
      boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
      opacity: service.active ? 1 : 0.6,
      display: "flex", flexDirection: "column", gap: 12,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <div style={{ width: 42, height: 42, borderRadius: 12, background: "linear-gradient(135deg, #FEF0F3, #F9E8EC)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, border: "1px solid #EDD8DC", flexShrink: 0 }}>
            ✂️
          </div>
          <div>
            <div style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.95rem" }}>{service.name}</div>
            {!service.active && <span style={{ fontSize: "0.72rem", color: "#9B8A8F" }}>Inativo</span>}
          </div>
        </div>
        <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
          <ServicoForm serviceId={service.id} initial={{ name: service.name, description: service.description || "", price: service.price, duration: service.duration, active: service.active }} />
          <button onClick={handleDelete} disabled={deleting} style={{ background: "none", border: "none", cursor: "pointer", color: "#9B8A8F", fontSize: 16, padding: 6 }}>
            🗑
          </button>
        </div>
      </div>

      {service.description && (
        <p style={{ fontSize: "0.78rem", color: "#9B8A8F", lineHeight: 1.5, margin: 0 }}>{service.description}</p>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 8, borderTop: "1px solid #F0E0E5" }}>
        <span style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, color: "#C97B8E", fontSize: "1.1rem" }}>{formatCurrency(service.price)}</span>
        <span style={{ fontSize: "0.78rem", color: "#9B8A8F", background: "#FBF5F7", padding: "4px 10px", borderRadius: 100, border: "1px solid #EDD8DC" }}>
          ⏱ {service.duration} min
        </span>
      </div>
    </div>
  );
}
