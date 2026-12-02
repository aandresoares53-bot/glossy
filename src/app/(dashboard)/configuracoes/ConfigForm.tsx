"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://glossy-tau.vercel.app";

export default function ConfigForm({ initialData }: {
  initialData: { name: string | null; studioName: string | null; phone: string | null; bio: string | null; address: string | null; slug: string | null; avatarUrl: string | null; pixKey?: string | null; appointmentBuffer?: number | null; cancellationPolicy?: string | null };
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: initialData.name || "",
    studioName: initialData.studioName || "",
    phone: initialData.phone || "",
    bio: initialData.bio || "",
    address: initialData.address || "",
    avatarUrl: initialData.avatarUrl || "",
    pixKey: initialData.pixKey || "",
    appointmentBuffer: initialData.appointmentBuffer ?? 15,
    cancellationPolicy: initialData.cancellationPolicy || "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    setLoading(false);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
    router.refresh();
  }

  const inp = (f: string): React.CSSProperties => ({
    width: "100%", background: "#FBF5F7", borderRadius: 12, padding: "11px 14px",
    fontSize: "0.875rem", color: "#2D2A2B", fontFamily: "inherit", outline: "none",
    border: focused === f ? "1.5px solid #C97B8E" : "1.5px solid #EDD8DC",
    boxShadow: focused === f ? "0 0 0 3px rgba(201,123,142,0.12)" : "none",
    transition: "all 0.2s", boxSizing: "border-box",
  });
  const fp = (f: string) => ({ onFocus: () => setFocused(f), onBlur: () => setFocused(null) });
  const lbl: React.CSSProperties = { display: "block", fontSize: "0.72rem", fontWeight: 700, color: "#7A6870", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 6 };

  return (
    <div style={{ background: "white", borderRadius: 20, padding: "24px", border: "1px solid #F0E0E5", boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
      {/* Section header */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 22 }}>
        <div style={{ width: 38, height: 38, borderRadius: 12, background: "linear-gradient(135deg, #FEF0F3, #F9E8EC)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, border: "1px solid #EDD8DC" }}>
          🏪
        </div>
        <div>
          <h2 style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "1rem" }}>Perfil do estúdio</h2>
          <p style={{ fontSize: "0.78rem", color: "#9B8A8F" }}>Suas informações públicas</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }} className="config-grid">
          <div>
            <label style={lbl}>Seu nome</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={inp("name")} {...fp("name")} placeholder="Gabriela Santos" />
          </div>
          <div>
            <label style={lbl}>Nome do estúdio</label>
            <input value={form.studioName} onChange={(e) => setForm({ ...form, studioName: e.target.value })} style={inp("studio")} {...fp("studio")} placeholder="Studio Gabi Nails" />
          </div>
          <div>
            <label style={lbl}>WhatsApp</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} style={inp("phone")} {...fp("phone")} placeholder="(11) 99999-9999" />
          </div>
          <div>
            <label style={lbl}>Endereço</label>
            <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} style={inp("addr")} {...fp("addr")} placeholder="Rua, Bairro, Cidade" />
          </div>
        </div>

        <div>
          <label style={lbl}>Bio</label>
          <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} style={{ ...inp("bio"), resize: "none", height: 80 }} {...fp("bio")} placeholder="Conta um pouco sobre você e seu estúdio..." />
        </div>

        <div>
          <label style={lbl}>Chave PIX (para receber pagamentos)</label>
          <input value={form.pixKey} onChange={(e) => setForm({ ...form, pixKey: e.target.value })} style={inp("pix")} {...fp("pix")} placeholder="Telefone, CPF, e-mail ou chave aleatória" />
          <p style={{ fontSize: "0.72rem", color: "#9B8A8F", marginTop: 5 }}>A chave PIX aparece para a cliente no passo de pagamento do agendamento.</p>
        </div>

        <div>
          <label style={lbl}>Intervalo entre agendamentos</label>
          <select value={form.appointmentBuffer} onChange={(e) => setForm({ ...form, appointmentBuffer: Number(e.target.value) })} style={{ ...inp("buf"), cursor: "pointer" }} {...fp("buf")}>
            {[0, 10, 15, 20, 30, 45, 60].map(v => <option key={v} value={v}>{v === 0 ? "Sem intervalo" : `${v} minutos`}</option>)}
          </select>
          <p style={{ fontSize: "0.72rem", color: "#9B8A8F", marginTop: 5 }}>Tempo de descanso entre um atendimento e o próximo.</p>
        </div>

        <div>
          <label style={lbl}>Política de cancelamento</label>
          <textarea value={form.cancellationPolicy} onChange={(e) => setForm({ ...form, cancellationPolicy: e.target.value })} style={{ ...inp("cancel"), resize: "none", height: 80 }} {...fp("cancel")} placeholder="Ex: Cancelamentos com menos de 24h de antecedência não serão reembolsados." />
          <p style={{ fontSize: "0.72rem", color: "#9B8A8F", marginTop: 5 }}>Exibida para a cliente durante o agendamento.</p>
        </div>

        <div>
          <label style={lbl}>URL da foto de perfil</label>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            {form.avatarUrl && (
              <div style={{ width: 52, height: 52, borderRadius: "50%", border: "2px solid #EDD8DC", overflow: "hidden", flexShrink: 0 }}>
                <img src={form.avatarUrl} alt="Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
              </div>
            )}
            <input value={form.avatarUrl} onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })} style={{ ...inp("avatar"), flex: 1 }} {...fp("avatar")} placeholder="https://..." />
          </div>
        </div>

        {initialData.slug && (
          <div style={{ background: "linear-gradient(135deg, #FEF0F3, #F9E8EC)", borderRadius: 12, padding: "12px 16px", border: "1px solid #EDD8DC", display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 16 }}>🔗</span>
            <div>
              <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "#7A6870", textTransform: "uppercase", letterSpacing: "0.5px" }}>Seu link público</span>
              <div style={{ fontSize: "0.82rem", color: "#C97B8E", fontWeight: 600, marginTop: 2 }}>
                {appUrl}/agenda/{initialData.slug}
              </div>
            </div>
          </div>
        )}

        <div>
          <button type="submit" disabled={loading} style={{
            background: success ? "linear-gradient(135deg, #15803D, #166534)" : "linear-gradient(135deg, #C97B8E, #A85E72)",
            color: "white", fontWeight: 700, fontSize: "0.875rem",
            padding: "12px 24px", borderRadius: 14, border: "none",
            cursor: "pointer", fontFamily: "inherit",
            boxShadow: "0 4px 14px rgba(201,123,142,0.3)", transition: "all 0.3s",
          }}>
            {success ? "✓ Salvo com sucesso!" : loading ? "Salvando..." : "💾 Salvar alterações"}
          </button>
        </div>
      </form>
      <style>{`@media(max-width:600px){ .config-grid{ grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}
