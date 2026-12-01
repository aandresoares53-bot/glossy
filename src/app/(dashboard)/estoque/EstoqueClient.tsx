"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Material = {
  id: string; name: string; brand: string | null; unit: string;
  quantity: number; minQuantity: number; costPerUnit: number;
  category: string | null; notes: string | null;
};

const CATEGORIES = ["Gel", "Acrilico", "Fibra", "Esmalte", "Ferramenta", "Higiene", "Embalagem", "Outros"];
const UNITS = ["un", "ml", "g", "cx", "kt", "par", "rolo"];

const empty = { name: "", brand: "", unit: "un", quantity: 0, minQuantity: 1, costPerUnit: 0, category: "Outros", notes: "" };

export default function EstoqueClient({ initialMaterials }: { initialMaterials: Material[] }) {
  const router = useRouter();
  const [materials, setMaterials] = useState(initialMaterials);
  const [modal, setModal] = useState<"new" | "edit" | "adjust" | null>(null);
  const [selected, setSelected] = useState<Material | null>(null);
  const [form, setForm] = useState(empty);
  const [adjustQty, setAdjustQty] = useState(0);
  const [adjustType, setAdjustType] = useState<"add" | "remove">("add");
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("Todos");

  const lowStock = materials.filter(m => m.quantity <= m.minQuantity);
  const totalValue = materials.reduce((s, m) => s + m.quantity * m.costPerUnit, 0);

  const filtered = materials.filter(m => {
    const matchSearch = m.name.toLowerCase().includes(search.toLowerCase()) || (m.brand || "").toLowerCase().includes(search.toLowerCase());
    const matchCat = catFilter === "Todos" || m.category === catFilter;
    return matchSearch && matchCat;
  });

  async function saveNew() {
    setLoading(true);
    const res = await fetch("/api/materiais", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const created = await res.json();
    setMaterials([...materials, created].sort((a,b) => a.name.localeCompare(b.name)));
    setModal(null); setForm(empty); setLoading(false);
  }

  async function saveEdit() {
    if (!selected) return;
    setLoading(true);
    const res = await fetch(`/api/materiais/${selected.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const updated = await res.json();
    setMaterials(materials.map(m => m.id === updated.id ? updated : m));
    setModal(null); setSelected(null); setLoading(false);
  }

  async function saveAdjust() {
    if (!selected) return;
    setLoading(true);
    const newQty = adjustType === "add" ? selected.quantity + adjustQty : Math.max(0, selected.quantity - adjustQty);
    const res = await fetch(`/api/materiais/${selected.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ quantity: newQty }) });
    const updated = await res.json();
    setMaterials(materials.map(m => m.id === updated.id ? updated : m));
    setModal(null); setSelected(null); setAdjustQty(0); setLoading(false);
  }

  async function deleteMat(id: string, name: string) {
    if (!confirm(`Excluir "${name}"?`)) return;
    await fetch(`/api/materiais/${id}`, { method: "DELETE" });
    setMaterials(materials.filter(m => m.id !== id));
  }

  function openEdit(m: Material) {
    setSelected(m);
    setForm({ name: m.name, brand: m.brand || "", unit: m.unit, quantity: m.quantity, minQuantity: m.minQuantity, costPerUnit: m.costPerUnit, category: m.category || "Outros", notes: m.notes || "" });
    setModal("edit");
  }

  function openAdjust(m: Material) {
    setSelected(m); setAdjustQty(0); setAdjustType("add"); setModal("adjust");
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

  const statusColor = (m: Material) => m.quantity === 0 ? { bg: "#FEF2F2", color: "#B91C1C", label: "Sem estoque" }
    : m.quantity <= m.minQuantity ? { bg: "#FFFBEB", color: "#B45309", label: "Estoque baixo" }
    : { bg: "#F0FDF4", color: "#15803D", label: "OK" };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.6rem,4vw,2.2rem)", fontWeight: 700, color: "#2D2A2B", lineHeight: 1.2, marginBottom: 6 }}>
            Estoque
          </h1>
          <p style={{ color: "#9B8A8F", fontSize: "0.9rem" }}>Controle seus materiais e insumos</p>
        </div>
        <button onClick={() => { setForm(empty); setModal("new"); }} style={{ background: "linear-gradient(135deg, #C97B8E, #A85E72)", color: "white", fontWeight: 700, fontSize: "0.85rem", padding: "10px 18px", borderRadius: 14, border: "none", cursor: "pointer", fontFamily: "inherit", boxShadow: "0 4px 14px rgba(201,123,142,0.3)" }}>
          + Novo material
        </button>
      </div>

      {/* KPI cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }} className="estoque-kpi">
        {[
          { emoji: "📦", label: "Total de itens", value: materials.length, sub: "materiais cadastrados", accent: "#C97B8E" },
          { emoji: "⚠️", label: "Estoque baixo", value: lowStock.length, sub: "precisam de reposição", accent: lowStock.length > 0 ? "#B45309" : "#15803D" },
          { emoji: "💰", label: "Valor em estoque", value: `R$ ${totalValue.toFixed(2).replace(".", ",")}`, sub: "custo total estimado", accent: "#7B9EC9" },
        ].map(s => (
          <div key={s.label} style={{ background: "white", borderRadius: 20, padding: "18px", border: "1px solid #F0E0E5", boxShadow: "0 2px 12px rgba(0,0,0,0.04)", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: -14, right: -14, width: 60, height: 60, borderRadius: "50%", background: s.accent + "14" }} />
            <div style={{ fontSize: 22, marginBottom: 8 }}>{s.emoji}</div>
            <div style={{ fontSize: "0.68rem", fontWeight: 700, color: "#9B8A8F", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 2 }}>{s.label}</div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.6rem", fontWeight: 700, color: "#2D2A2B", lineHeight: 1 }}>{s.value}</div>
            <div style={{ fontSize: "0.72rem", color: "#9B8A8F", marginTop: 3 }}>{s.sub}</div>
          </div>
        ))}
        <style>{`@media(max-width:600px){ .estoque-kpi{ grid-template-columns: 1fr 1fr !important; } }`}</style>
      </div>

      {/* Low stock alert */}
      {lowStock.length > 0 && (
        <div style={{ background: "#FFFBEB", border: "1px solid #FDE68A", borderRadius: 16, padding: "14px 18px", display: "flex", gap: 12, alignItems: "flex-start" }}>
          <span style={{ fontSize: 20 }}>⚠️</span>
          <div>
            <div style={{ fontWeight: 700, color: "#B45309", fontSize: "0.9rem", marginBottom: 4 }}>Itens com estoque baixo ou zerado</div>
            <div style={{ fontSize: "0.8rem", color: "#92400E" }}>{lowStock.map(m => m.name).join(" · ")}</div>
          </div>
        </div>
      )}

      {/* Search + filter */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Buscar material..." style={{ flex: 1, minWidth: 200, background: "white", border: "1px solid #EDD8DC", borderRadius: 12, padding: "10px 14px", fontSize: "0.875rem", fontFamily: "inherit", outline: "none", color: "#2D2A2B" }} />
        <select value={catFilter} onChange={e => setCatFilter(e.target.value)} style={{ background: "white", border: "1px solid #EDD8DC", borderRadius: 12, padding: "10px 14px", fontSize: "0.875rem", fontFamily: "inherit", outline: "none", color: "#2D2A2B", cursor: "pointer" }}>
          <option>Todos</option>
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      {/* Materials list */}
      {filtered.length === 0 ? (
        <div style={{ background: "white", borderRadius: 20, padding: "48px 24px", textAlign: "center", border: "1px solid #F0E0E5" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📦</div>
          <p style={{ color: "#9B8A8F" }}>{search ? "Nenhum material encontrado." : "Nenhum material cadastrado ainda."}</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {filtered.map(m => {
            const st = statusColor(m);
            return (
              <div key={m.id} style={{ background: "white", borderRadius: 20, padding: "16px 18px", border: "1px solid #F0E0E5", boxShadow: "0 2px 12px rgba(0,0,0,0.04)", display: "flex", alignItems: "center", gap: 14 }}>
                {/* Category badge */}
                <div style={{ width: 44, height: 44, borderRadius: 12, background: "linear-gradient(135deg, #FEF0F3, #F9E8EC)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.72rem", fontWeight: 700, color: "#C97B8E", border: "1px solid #EDD8DC", textAlign: "center", flexShrink: 0 }}>
                  {m.category?.slice(0,3).toUpperCase() || "MAT"}
                </div>
                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.95rem" }}>{m.name}</div>
                  {m.brand && <div style={{ fontSize: "0.75rem", color: "#9B8A8F" }}>{m.brand}</div>}
                  <div style={{ display: "flex", gap: 8, marginTop: 4, flexWrap: "wrap" }}>
                    <span style={{ fontSize: "0.68rem", padding: "2px 8px", borderRadius: 100, background: "#FBF5F7", color: "#7A6870", border: "1px solid #EDD8DC" }}>
                      {m.category}
                    </span>
                    <span style={{ fontSize: "0.68rem", padding: "2px 8px", borderRadius: 100, background: st.bg, color: st.color }}>
                      {st.label}
                    </span>
                  </div>
                </div>
                {/* Qty */}
                <div style={{ textAlign: "center", minWidth: 70 }}>
                  <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700, color: m.quantity <= m.minQuantity ? "#B45309" : "#2D2A2B", lineHeight: 1 }}>
                    {m.quantity % 1 === 0 ? m.quantity : m.quantity.toFixed(1)}
                  </div>
                  <div style={{ fontSize: "0.72rem", color: "#9B8A8F" }}>{m.unit} · mín {m.minQuantity}</div>
                  {m.costPerUnit > 0 && <div style={{ fontSize: "0.68rem", color: "#C0AEB3" }}>R${m.costPerUnit.toFixed(2)}/{m.unit}</div>}
                </div>
                {/* Actions */}
                <div style={{ display: "flex", flexDirection: "column", gap: 6, flexShrink: 0 }}>
                  <button onClick={() => openAdjust(m)} style={{ padding: "6px 12px", borderRadius: 10, border: "1px solid #EDD8DC", background: "white", fontSize: "0.75rem", fontWeight: 600, color: "#C97B8E", cursor: "pointer", fontFamily: "inherit" }}>
                    ± Ajustar
                  </button>
                  <div style={{ display: "flex", gap: 4 }}>
                    <button onClick={() => openEdit(m)} style={{ flex: 1, padding: "5px", borderRadius: 8, border: "none", background: "#FBF5F7", color: "#7A6870", cursor: "pointer", fontSize: 14 }}>✏️</button>
                    <button onClick={() => deleteMat(m.id, m.name)} style={{ flex: 1, padding: "5px", borderRadius: 8, border: "none", background: "#FEF2F2", color: "#B91C1C", cursor: "pointer", fontSize: 14 }}>🗑</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── MODAL: New / Edit ── */}
      {(modal === "new" || modal === "edit") && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 60, padding: 16 }} className="modal-center">
          <div style={{ background: "white", borderRadius: 24, padding: "26px 22px", width: "100%", maxWidth: 480, maxHeight: "90vh", overflowY: "auto", fontFamily: "'Plus Jakarta Sans', sans-serif", boxShadow: "0 24px 60px rgba(0,0,0,0.18)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.2rem", fontWeight: 700, color: "#2D2A2B" }}>
                {modal === "new" ? "Novo material" : "Editar material"}
              </h2>
              <button onClick={() => setModal(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#9B8A8F", fontSize: 20 }}>✕</button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div style={{ gridColumn: "1/-1" }}>
                  <label style={lbl}>Nome do material *</label>
                  <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} style={inp("name")} {...fp("name")} placeholder="Ex: Gel UV Crystal" />
                </div>
                <div>
                  <label style={lbl}>Marca</label>
                  <input value={form.brand} onChange={e => setForm({...form, brand: e.target.value})} style={inp("brand")} {...fp("brand")} placeholder="Nails Art" />
                </div>
                <div>
                  <label style={lbl}>Categoria</label>
                  <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} style={{ ...inp("cat"), cursor: "pointer" }}>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label style={lbl}>Quantidade atual</label>
                  <input type="number" value={form.quantity} onChange={e => setForm({...form, quantity: parseFloat(e.target.value)||0})} style={inp("qty")} {...fp("qty")} min="0" step="0.5" />
                </div>
                <div>
                  <label style={lbl}>Estoque mínimo</label>
                  <input type="number" value={form.minQuantity} onChange={e => setForm({...form, minQuantity: parseFloat(e.target.value)||0})} style={inp("min")} {...fp("min")} min="0" step="0.5" />
                </div>
                <div>
                  <label style={lbl}>Custo unitário (R$)</label>
                  <input type="number" value={form.costPerUnit} onChange={e => setForm({...form, costPerUnit: parseFloat(e.target.value)||0})} style={inp("cost")} {...fp("cost")} min="0" step="0.01" />
                </div>
                <div>
                  <label style={lbl}>Unidade</label>
                  <select value={form.unit} onChange={e => setForm({...form, unit: e.target.value})} style={{ ...inp("unit"), cursor: "pointer" }}>
                    {UNITS.map(u => <option key={u}>{u}</option>)}
                  </select>
                </div>
                <div style={{ gridColumn: "1/-1" }}>
                  <label style={lbl}>Notas</label>
                  <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} style={{ ...inp("notes"), resize: "none", height: 64 }} {...fp("notes")} placeholder="Observações opcionais..." />
                </div>
              </div>

              <div style={{ display: "flex", gap: 10, paddingTop: 4 }}>
                <button onClick={() => setModal(null)} style={{ flex: 1, padding: "11px", borderRadius: 12, border: "1.5px solid #EDD8DC", background: "white", color: "#7A6870", fontWeight: 600, fontSize: "0.875rem", cursor: "pointer", fontFamily: "inherit" }}>Cancelar</button>
                <button onClick={modal === "new" ? saveNew : saveEdit} disabled={loading || !form.name} style={{ flex: 1, padding: "11px", borderRadius: 12, border: "none", background: "linear-gradient(135deg, #C97B8E, #A85E72)", color: "white", fontWeight: 700, fontSize: "0.875rem", cursor: "pointer", fontFamily: "inherit", boxShadow: "0 4px 14px rgba(201,123,142,0.3)", opacity: !form.name ? 0.6 : 1 }}>
                  {loading ? "Salvando..." : "Salvar"}
                </button>
              </div>
            </div>
          </div>
          <style>{`@media(min-width:768px){ .modal-center{ align-items:center !important; } }`}</style>
        </div>
      )}

      {/* ── MODAL: Adjust ── */}
      {modal === "adjust" && selected && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 60, padding: 16 }}>
          <div style={{ background: "white", borderRadius: 24, padding: "26px 22px", width: "100%", maxWidth: 360, fontFamily: "'Plus Jakarta Sans', sans-serif", boxShadow: "0 24px 60px rgba(0,0,0,0.18)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.1rem", fontWeight: 700, color: "#2D2A2B" }}>Ajustar estoque</h2>
              <button onClick={() => setModal(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#9B8A8F", fontSize: 20 }}>✕</button>
            </div>
            <div style={{ background: "#FBF5F7", borderRadius: 12, padding: "12px 16px", marginBottom: 18, textAlign: "center" }}>
              <div style={{ fontWeight: 700, color: "#2D2A2B" }}>{selected.name}</div>
              <div style={{ fontSize: "0.78rem", color: "#9B8A8F" }}>Atual: <strong style={{ color: "#C97B8E" }}>{selected.quantity} {selected.unit}</strong></div>
            </div>

            <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
              {(["add", "remove"] as const).map(t => (
                <button key={t} onClick={() => setAdjustType(t)} style={{ flex: 1, padding: "10px", borderRadius: 12, border: "none", fontWeight: 700, fontSize: "0.85rem", cursor: "pointer", fontFamily: "inherit", background: adjustType === t ? (t === "add" ? "linear-gradient(135deg,#15803D,#166534)" : "linear-gradient(135deg,#B91C1C,#991B1B)") : "#F3F4F6", color: adjustType === t ? "white" : "#6B7280" }}>
                  {t === "add" ? "➕ Entrada" : "➖ Saída"}
                </button>
              ))}
            </div>

            <div style={{ marginBottom: 18 }}>
              <label style={lbl}>Quantidade ({selected.unit})</label>
              <input type="number" value={adjustQty} onChange={e => setAdjustQty(parseFloat(e.target.value)||0)} style={inp("aqty")} {...fp("aqty")} min="0" step="0.5" />
              <div style={{ fontSize: "0.75rem", color: "#9B8A8F", marginTop: 6, textAlign: "center" }}>
                Novo estoque: <strong style={{ color: "#2D2A2B" }}>
                  {adjustType === "add" ? (selected.quantity + adjustQty).toFixed(1) : Math.max(0, selected.quantity - adjustQty).toFixed(1)} {selected.unit}
                </strong>
              </div>
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setModal(null)} style={{ flex: 1, padding: "11px", borderRadius: 12, border: "1.5px solid #EDD8DC", background: "white", color: "#7A6870", fontWeight: 600, fontSize: "0.875rem", cursor: "pointer", fontFamily: "inherit" }}>Cancelar</button>
              <button onClick={saveAdjust} disabled={loading || adjustQty === 0} style={{ flex: 1, padding: "11px", borderRadius: 12, border: "none", background: "linear-gradient(135deg,#C97B8E,#A85E72)", color: "white", fontWeight: 700, fontSize: "0.875rem", cursor: "pointer", fontFamily: "inherit", boxShadow: "0 4px 14px rgba(201,123,142,0.3)", opacity: adjustQty === 0 ? 0.6 : 1 }}>
                {loading ? "Salvando..." : "Confirmar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
