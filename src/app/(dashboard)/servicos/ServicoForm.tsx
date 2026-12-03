"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ServicoForm({ label = "+ Novo serviço", serviceId, initial }: {
  label?: string;
  serviceId?: string;
  initial?: { name: string; description: string; price: number; duration: number; active: boolean; imageUrl?: string | null };
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: initial?.name || "",
    description: initial?.description || "",
    price: initial?.price?.toString() || "",
    duration: initial?.duration?.toString() || "60",
    active: initial?.active ?? true,
    imageUrl: initial?.imageUrl || "",
  });

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const method = serviceId ? "PUT" : "POST";
    const url = serviceId ? `/api/services/${serviceId}` : "/api/services";
    await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, price: parseFloat(form.price), duration: parseInt(form.duration) }) });
    setLoading(false);
    setOpen(false);
    router.refresh();
  }

  const inp = (field: string): React.CSSProperties => ({
    width: "100%", background: "#FBF5F7", borderRadius: 12, padding: "11px 14px",
    fontSize: "0.875rem", color: "#2D2A2B", fontFamily: "inherit", outline: "none",
    border: focused === field ? "1.5px solid #C97B8E" : "1.5px solid #EDD8DC",
    boxShadow: focused === field ? "0 0 0 3px rgba(201,123,142,0.12)" : "none",
    transition: "all 0.2s", boxSizing: "border-box",
  });

  const fp = (f: string) => ({ onFocus: () => setFocused(f), onBlur: () => setFocused(null) });

  const triggerStyle: React.CSSProperties = serviceId ? {
    background: "none", border: "none", cursor: "pointer", color: "#9B8A8F", fontSize: 16, padding: 6,
  } : {
    background: "linear-gradient(135deg, #C97B8E, #A85E72)",
    color: "white", fontWeight: 700, fontSize: "0.85rem",
    padding: "10px 18px", borderRadius: 14, border: "none",
    cursor: "pointer", fontFamily: "inherit",
    boxShadow: "0 4px 14px rgba(201,123,142,0.3)",
  };

  return (
    <>
      <button onClick={() => setOpen(true)} style={triggerStyle}>{serviceId ? "✏️" : label}</button>

      {open && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 60, padding: 16 }} className="modal-overlay">
          <div style={{ background: "white", borderRadius: 24, padding: "28px 24px", width: "100%", maxWidth: 440, maxHeight: "90vh", overflowY: "auto", fontFamily: "'Plus Jakarta Sans', sans-serif", boxShadow: "0 24px 60px rgba(0,0,0,0.18)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.3rem", fontWeight: 700, color: "#2D2A2B" }}>
                {serviceId ? "Editar serviço" : "Novo serviço"}
              </h2>
              <button onClick={() => setOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", color: "#9B8A8F", fontSize: 20, lineHeight: 1 }}>✕</button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={{ display: "block", fontSize: "0.72rem", fontWeight: 700, color: "#7A6870", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 6 }}>Nome do serviço *</label>
                <input name="name" value={form.name} onChange={handleChange} style={inp("name")} {...fp("name")} placeholder="Ex: Alongamento em Fibra de Vidro" required />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "0.72rem", fontWeight: 700, color: "#7A6870", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 6 }}>Descrição</label>
                <textarea name="description" value={form.description} onChange={handleChange} style={{ ...inp("desc"), resize: "none", height: 80 }} {...fp("desc")} placeholder="Descreva o serviço..." />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "0.72rem", fontWeight: 700, color: "#7A6870", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 6 }}>Foto do serviço (URL)</label>
                {form.imageUrl && (
                  <img src={form.imageUrl} alt="Preview" style={{ width: "100%", height: 120, objectFit: "cover", borderRadius: 10, marginBottom: 8 }} onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                )}
                <input name="imageUrl" value={form.imageUrl} onChange={handleChange} style={inp("imageUrl")} {...fp("imageUrl")} placeholder="https://... (link de imagem do Instagram, etc)" />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.72rem", fontWeight: 700, color: "#7A6870", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 6 }}>Preço (R$) *</label>
                  <input type="number" name="price" value={form.price} onChange={handleChange} style={inp("price")} {...fp("price")} placeholder="150.00" step="0.01" min="0" required />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.72rem", fontWeight: 700, color: "#7A6870", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 6 }}>Duração (min) *</label>
                  <input type="number" name="duration" value={form.duration} onChange={handleChange} style={inp("duration")} {...fp("duration")} placeholder="60" min="15" step="15" required />
                </div>
              </div>
              <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
                <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} style={{ accentColor: "#C97B8E", width: 16, height: 16 }} />
                <span style={{ fontSize: "0.875rem", color: "#2D2A2B" }}>Serviço ativo</span>
              </label>
              <div style={{ display: "flex", gap: 10, paddingTop: 8 }}>
                <button type="button" onClick={() => setOpen(false)} style={{ flex: 1, padding: "12px", borderRadius: 12, border: "1.5px solid #EDD8DC", background: "white", color: "#7A6870", fontWeight: 600, fontSize: "0.875rem", cursor: "pointer", fontFamily: "inherit" }}>
                  Cancelar
                </button>
                <button type="submit" disabled={loading} style={{ flex: 1, padding: "12px", borderRadius: 12, border: "none", background: "linear-gradient(135deg, #C97B8E, #A85E72)", color: "white", fontWeight: 700, fontSize: "0.875rem", cursor: "pointer", fontFamily: "inherit", boxShadow: "0 4px 14px rgba(201,123,142,0.3)" }}>
                  {loading ? "Salvando..." : "Salvar"}
                </button>
              </div>
            </form>
          </div>
          <style>{`@media(min-width:768px){ .modal-overlay{ align-items: center !important; } }`}</style>
        </div>
      )}
    </>
  );
}
