"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { formatCurrency } from "@/lib/utils";
import ServicoForm from "./ServicoForm";

type ServiceMaterial = {
  id: string;
  materialId: string;
  quantity: number;
  material: { id: string; name: string; unit: string; quantity: number };
};

type UserMaterial = { id: string; name: string; unit: string; quantity: number };

export default function ServicoCard({ service }: {
  service: { id: string; name: string; description: string | null; price: number; duration: number; active: boolean; imageUrl?: string | null };
}) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [showMaterials, setShowMaterials] = useState(false);
  const [links, setLinks] = useState<ServiceMaterial[]>([]);
  const [allMaterials, setAllMaterials] = useState<UserMaterial[]>([]);
  const [selMat, setSelMat] = useState("");
  const [selQty, setSelQty] = useState("1");
  const [matLoading, setMatLoading] = useState(false);

  useEffect(() => {
    if (!showMaterials) return;
    setMatLoading(true);
    Promise.all([
      fetch(`/api/services/${service.id}/materials`).then(r => r.json()),
      fetch("/api/materiais").then(r => r.json()),
    ]).then(([linked, all]) => {
      setLinks(linked);
      setAllMaterials(all);
      if (all.length > 0) setSelMat(all[0].id);
    }).finally(() => setMatLoading(false));
  }, [showMaterials, service.id]);

  async function handleDelete() {
    if (!confirm(`Excluir "${service.name}"?`)) return;
    setDeleting(true);
    await fetch(`/api/services/${service.id}`, { method: "DELETE" });
    router.refresh();
  }

  async function addMaterial() {
    if (!selMat) return;
    setMatLoading(true);
    const res = await fetch(`/api/services/${service.id}/materials`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ materialId: selMat, quantity: parseFloat(selQty) || 1 }),
    });
    const item = await res.json();
    setLinks(prev => {
      const idx = prev.findIndex(l => l.materialId === item.materialId);
      if (idx >= 0) { const copy = [...prev]; copy[idx] = item; return copy; }
      return [...prev, item];
    });
    setMatLoading(false);
  }

  async function removeMaterial(materialId: string) {
    setMatLoading(true);
    await fetch(`/api/services/${service.id}/materials`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ materialId }),
    });
    setLinks(prev => prev.filter(l => l.materialId !== materialId));
    setMatLoading(false);
  }

  return (
    <>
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
            <button onClick={() => setShowMaterials(true)} style={{ background: "none", border: "none", cursor: "pointer", color: "#9B8A8F", fontSize: 16, padding: 6 }} title="Materiais">
              🧴
            </button>
            <ServicoForm serviceId={service.id} initial={{ name: service.name, description: service.description || "", price: service.price, duration: service.duration, active: service.active, imageUrl: service.imageUrl }} />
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

      {/* Materials Modal */}
      {showMaterials && (
        <div onClick={() => setShowMaterials(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 50, display: "flex", alignItems: "flex-end", justifyContent: "center" }} className="modal-center">
          <div onClick={e => e.stopPropagation()} style={{ background: "white", borderRadius: "24px 24px 0 0", padding: 24, width: "100%", maxWidth: 480, maxHeight: "80vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div>
                <h3 style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "1rem", margin: 0 }}>🧴 Materiais usados</h3>
                <p style={{ fontSize: "0.78rem", color: "#9B8A8F", margin: "4px 0 0" }}>{service.name}</p>
              </div>
              <button onClick={() => setShowMaterials(false)} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: "#9B8A8F" }}>✕</button>
            </div>

            {matLoading && <p style={{ textAlign: "center", color: "#9B8A8F", fontSize: "0.85rem" }}>Carregando...</p>}

            {!matLoading && links.length === 0 && (
              <p style={{ fontSize: "0.82rem", color: "#9B8A8F", textAlign: "center", padding: "12px 0" }}>Nenhum material vinculado.</p>
            )}

            {links.map(link => (
              <div key={link.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", background: "#FBF5F7", borderRadius: 12, marginBottom: 8, border: "1px solid #EDD8DC" }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: "0.85rem", color: "#2D2A2B" }}>{link.material.name}</div>
                  <div style={{ fontSize: "0.72rem", color: "#9B8A8F" }}>{link.quantity} {link.material.unit} por serviço</div>
                </div>
                <button onClick={() => removeMaterial(link.materialId)} style={{ background: "none", border: "none", cursor: "pointer", color: "#B91C1C", fontSize: 16, padding: 4 }}>🗑</button>
              </div>
            ))}

            <div style={{ borderTop: "1px solid #F0E0E5", paddingTop: 16, marginTop: 8 }}>
              <p style={{ fontSize: "0.78rem", fontWeight: 700, color: "#7A6870", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 10 }}>Adicionar material</p>
              {allMaterials.length === 0 ? (
                <p style={{ fontSize: "0.82rem", color: "#9B8A8F" }}>Cadastre materiais no Estoque primeiro.</p>
              ) : (
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <select value={selMat} onChange={e => setSelMat(e.target.value)} style={{ flex: 2, background: "#FBF5F7", border: "1.5px solid #EDD8DC", borderRadius: 10, padding: "9px 12px", fontSize: "0.85rem", fontFamily: "inherit", color: "#2D2A2B", outline: "none" }}>
                    {allMaterials.map(m => <option key={m.id} value={m.id}>{m.name} ({m.unit})</option>)}
                  </select>
                  <input type="number" min="0.1" step="0.1" value={selQty} onChange={e => setSelQty(e.target.value)} style={{ width: 72, background: "#FBF5F7", border: "1.5px solid #EDD8DC", borderRadius: 10, padding: "9px 12px", fontSize: "0.85rem", fontFamily: "inherit", color: "#2D2A2B", outline: "none" }} />
                  <button onClick={addMaterial} disabled={matLoading} style={{ background: "linear-gradient(135deg, #C97B8E, #A85E72)", color: "white", fontWeight: 700, fontSize: "0.85rem", padding: "9px 16px", borderRadius: 10, border: "none", cursor: "pointer", fontFamily: "inherit" }}>
                    + Vincular
                  </button>
                </div>
              )}
            </div>
          </div>
          <style>{`@media(min-width:768px){ .modal-center{ align-items:center !important; } }`}</style>
        </div>
      )}
    </>
  );
}
