"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const TEMPLATES = [
  { name: "Alongamento em Gel", price: 150, duration: 120, description: "Alongamento completo com gel UV/LED" },
  { name: "Alongamento em Fibra de Vidro", price: 130, duration: 120, description: "Alongamento com fibra de vidro resistente" },
  { name: "Encapsulamento", price: 160, duration: 120, description: "Encapsulamento com decoração interna" },
  { name: "Baby Boomer", price: 180, duration: 150, description: "Técnica ombré branco com base rosada" },
  { name: "Manutenção em Gel", price: 100, duration: 90, description: "Manutenção e reequilíbrio de gel" },
  { name: "Esmaltação em Gel", price: 80, duration: 60, description: "Esmaltação com gel de alta durabilidade" },
  { name: "Francesa em Gel", price: 120, duration: 90, description: "Francesa clássica em gel permanente" },
  { name: "Remoção de Gel", price: 60, duration: 60, description: "Remoção segura de gel ou acrílico" },
  { name: "Esmaltação Convencional", price: 40, duration: 45, description: "Esmaltação tradicional com esmalte comum" },
  { name: "Nail Art (por dedo)", price: 15, duration: 30, description: "Arte personalizada em unhas" },
  { name: "Spa das Mãos", price: 70, duration: 60, description: "Hidratação, esfoliação e esmaltação" },
  { name: "Cutilagem Completa", price: 35, duration: 40, description: "Cutilagem e acabamento profissional" },
];

export default function ServicosOnboarding() {
  const router = useRouter();
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", price: "", duration: "60" });
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);
  const [adding, setAdding] = useState<number | null>(null);

  function openTemplate(t: typeof TEMPLATES[0]) {
    setForm({ name: t.name, description: t.description, price: t.price.toString(), duration: t.duration.toString() });
    setModal(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/services", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, price: parseFloat(form.price), duration: parseInt(form.duration), active: true }) });
    setLoading(false);
    setModal(false);
    router.refresh();
  }

  async function quickAdd(t: typeof TEMPLATES[0], i: number) {
    setAdding(i);
    await fetch("/api/services", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: t.name, description: t.description, price: t.price, duration: t.duration, active: true }) });
    setAdding(null);
    router.refresh();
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
    <>
      <div style={{ background: "linear-gradient(135deg, #FEF0F3, #F9E8EC)", borderRadius: 20, padding: "20px 22px", border: "1px solid #EDD8DC", marginBottom: 4 }}>
        <div style={{ fontWeight: 700, color: "#A85E72", fontSize: "0.95rem", marginBottom: 4 }}>✨ Comece rápido!</div>
        <p style={{ color: "#7A6870", fontSize: "0.85rem", lineHeight: 1.5 }}>
          Clique em <strong>Adicionar</strong> para cadastrar um serviço com valores sugeridos, ou em <strong>✏️ Editar</strong> para personalizar antes de salvar.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }} className="onb-grid">
        {TEMPLATES.map((t, i) => (
          <div key={i} style={{ background: "white", borderRadius: 18, padding: "14px 16px", border: "1px solid #F0E0E5", boxShadow: "0 2px 8px rgba(0,0,0,0.04)", display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.9rem", lineHeight: 1.3 }}>{t.name}</div>
                <div style={{ fontSize: "0.73rem", color: "#9B8A8F", marginTop: 3 }}>{t.description}</div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <span style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, color: "#C97B8E", fontSize: "1.05rem" }}>R$ {t.price.toFixed(2).replace(".", ",")}</span>
                <span style={{ fontSize: "0.72rem", color: "#C0AEB3", marginLeft: 6 }}>· {t.duration}min</span>
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                <button onClick={() => openTemplate(t)} title="Editar antes de adicionar" style={{ width: 32, height: 32, borderRadius: 10, border: "1px solid #EDD8DC", background: "white", cursor: "pointer", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>✏️</button>
                <button onClick={() => quickAdd(t, i)} disabled={adding === i} style={{ padding: "6px 12px", borderRadius: 10, border: "none", background: adding === i ? "#EDD8DC" : "linear-gradient(135deg, #C97B8E, #A85E72)", color: "white", fontWeight: 700, fontSize: "0.78rem", cursor: adding === i ? "not-allowed" : "pointer", fontFamily: "inherit", whiteSpace: "nowrap" }}>
                  {adding === i ? "..." : "Adicionar"}
                </button>
              </div>
            </div>
          </div>
        ))}
        <style>{`@media(max-width:600px){ .onb-grid{ grid-template-columns: 1fr !important; } }`}</style>
      </div>

      {/* Edit modal */}
      {modal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 60, padding: 16 }} className="modal-overlay">
          <div style={{ background: "white", borderRadius: 24, padding: "26px 22px", width: "100%", maxWidth: 440, maxHeight: "90vh", overflowY: "auto", fontFamily: "'Plus Jakarta Sans', sans-serif", boxShadow: "0 24px 60px rgba(0,0,0,0.2)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.2rem", fontWeight: 700, color: "#2D2A2B" }}>Personalizar serviço</h2>
              <button onClick={() => setModal(false)} style={{ background: "none", border: "none", cursor: "pointer", color: "#9B8A8F", fontSize: 20 }}>✕</button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 13 }}>
              <div>
                <label style={lbl}>Nome *</label>
                <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} style={inp("name")} {...fp("name")} required />
              </div>
              <div>
                <label style={lbl}>Descrição</label>
                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} style={{ ...inp("desc"), resize: "none", height: 70 }} {...fp("desc")} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={lbl}>Preço (R$) *</label>
                  <input type="number" value={form.price} onChange={e => setForm({...form, price: e.target.value})} style={inp("price")} {...fp("price")} step="0.01" min="0" required />
                </div>
                <div>
                  <label style={lbl}>Duração (min) *</label>
                  <input type="number" value={form.duration} onChange={e => setForm({...form, duration: e.target.value})} style={inp("dur")} {...fp("dur")} min="15" step="15" required />
                </div>
              </div>
              <div style={{ display: "flex", gap: 10, paddingTop: 4 }}>
                <button type="button" onClick={() => setModal(false)} style={{ flex: 1, padding: "11px", borderRadius: 12, border: "1.5px solid #EDD8DC", background: "white", color: "#7A6870", fontWeight: 600, fontSize: "0.875rem", cursor: "pointer", fontFamily: "inherit" }}>Cancelar</button>
                <button type="submit" disabled={loading} style={{ flex: 1, padding: "11px", borderRadius: 12, border: "none", background: "linear-gradient(135deg, #C97B8E, #A85E72)", color: "white", fontWeight: 700, fontSize: "0.875rem", cursor: "pointer", fontFamily: "inherit", boxShadow: "0 4px 14px rgba(201,123,142,0.3)" }}>
                  {loading ? "Salvando..." : "Salvar ✓"}
                </button>
              </div>
            </form>
          </div>
          <style>{`@media(min-width:768px){ .modal-overlay{ align-items:center !important; } }`}</style>
        </div>
      )}
    </>
  );
}
