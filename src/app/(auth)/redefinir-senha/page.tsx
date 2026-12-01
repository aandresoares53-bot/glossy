"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";

const S = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #FDF8F6 0%, #F9EEF1 50%, #FDF8F6 100%)",
    display: "flex", alignItems: "center", justifyContent: "center",
    padding: "1.5rem", fontFamily: "'Plus Jakarta Sans', sans-serif",
    position: "relative" as const, overflow: "hidden",
  },
  blob1: { position: "absolute" as const, top: -100, right: -100, width: 400, height: 400, background: "radial-gradient(circle, rgba(201,123,142,0.14) 0%, transparent 70%)", borderRadius: "50%", pointerEvents: "none" as const },
  blob2: { position: "absolute" as const, bottom: -80, left: -80, width: 350, height: 350, background: "radial-gradient(circle, rgba(201,123,142,0.09) 0%, transparent 70%)", borderRadius: "50%", pointerEvents: "none" as const },
  card: { width: "100%", maxWidth: 420, position: "relative" as const, zIndex: 1 },
  logo: { textAlign: "center" as const, marginBottom: 32 },
  logoText: { fontFamily: "'Playfair Display', serif", fontSize: 32, fontWeight: 700, color: "#C97B8E", textDecoration: "none", display: "block", letterSpacing: "-0.5px" },
  logoSub: { color: "#9B8A8F", fontSize: 13, marginTop: 6, display: "block" },
  box: { background: "white", borderRadius: 24, padding: "40px 36px", border: "1px solid #F0E0E5", boxShadow: "0 8px 40px rgba(201,123,142,0.12), 0 1px 2px rgba(0,0,0,0.04)" },
  title: { fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700, color: "#2D2A2B", marginBottom: 10, textAlign: "center" as const },
  subtitle: { color: "#9B8A8F", fontSize: "0.875rem", textAlign: "center" as const, lineHeight: 1.6, marginBottom: 28 },
  field: { marginBottom: 18 },
  label: { display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#7A6870", marginBottom: 6, letterSpacing: "0.3px", textTransform: "uppercase" as const },
  inputWrap: { position: "relative" as const },
  eyeBtn: { position: "absolute" as const, right: 14, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#9B8A8F", padding: 4, display: "flex", alignItems: "center", fontSize: 18 },
  error: { background: "#FFF0F0", border: "1px solid #FFD5D5", color: "#C0392B", borderRadius: 12, padding: "12px 16px", fontSize: "0.85rem", marginBottom: 20 },
  success: { background: "#F0FFF4", border: "1px solid #A3E6B8", color: "#1E7A42", borderRadius: 16, padding: "24px 20px", textAlign: "center" as const },
  btn: { width: "100%", background: "linear-gradient(135deg, #C97B8E, #A85E72)", color: "white", fontWeight: 700, fontSize: "0.95rem", padding: "14px", borderRadius: 14, border: "none", cursor: "pointer", fontFamily: "inherit", boxShadow: "0 6px 20px rgba(201,123,142,0.38)", transition: "transform 0.2s, box-shadow 0.2s", marginTop: 8 },
  link: { color: "#C97B8E", fontWeight: 600, textDecoration: "none" },
  foot: { textAlign: "center" as const, fontSize: "0.85rem", color: "#9B8A8F", marginTop: 24 },
};

function inp(focused: boolean): React.CSSProperties {
  return { width: "100%", background: "#FBF5F7", border: focused ? "1.5px solid #C97B8E" : "1.5px solid #EDD8DC", borderRadius: 12, padding: "13px 16px", paddingRight: 48, fontSize: "0.9rem", color: "#2D2A2B", fontFamily: "inherit", outline: "none", transition: "border-color 0.2s, box-shadow 0.2s", boxShadow: focused ? "0 0 0 3px rgba(201,123,142,0.14)" : "none", boxSizing: "border-box" };
}

function ResetForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showP, setShowP] = useState(false);
  const [showC, setShowC] = useState(false);
  const [focusedP, setFocusedP] = useState(false);
  const [focusedC, setFocusedC] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!token) setError("Link inválido. Solicite um novo link de recuperação.");
  }, [token]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) { setError("As senhas não coincidem."); return; }
    if (password.length < 6) { setError("A senha deve ter pelo menos 6 caracteres."); return; }
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error || "Erro ao redefinir senha"); setLoading(false); return; }
    setDone(true);
    setTimeout(() => router.push("/login"), 3000);
  }

  return (
    <div style={S.box}>
      {done ? (
        <div style={S.success}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.3rem", color: "#1E7A42", marginBottom: 10 }}>Senha redefinida!</h2>
          <p style={{ color: "#2D6A45", fontSize: "0.875rem", lineHeight: 1.6, marginBottom: 20 }}>Sua senha foi atualizada com sucesso. Redirecionando para o login...</p>
          <Link href="/login" style={{ ...S.link, fontSize: "0.875rem" }}>Ir para o login →</Link>
        </div>
      ) : (
        <>
          <h1 style={S.title}>Nova senha</h1>
          <p style={S.subtitle}>Escolha uma senha segura para a sua conta.</p>

          {error && <div style={S.error}>{error}</div>}

          <form onSubmit={handleSubmit}>
            <div style={S.field}>
              <label style={S.label}>Nova senha</label>
              <div style={S.inputWrap}>
                <input type={showP ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} style={inp(focusedP)} placeholder="Mínimo 6 caracteres" onFocus={() => setFocusedP(true)} onBlur={() => setFocusedP(false)} required />
                <button type="button" onClick={() => setShowP(!showP)} style={S.eyeBtn}>{showP ? "🙈" : "👁"}</button>
              </div>
            </div>
            <div style={S.field}>
              <label style={S.label}>Confirmar senha</label>
              <div style={S.inputWrap}>
                <input type={showC ? "text" : "password"} value={confirm} onChange={e => setConfirm(e.target.value)} style={inp(focusedC)} placeholder="Repita a senha" onFocus={() => setFocusedC(true)} onBlur={() => setFocusedC(false)} required />
                <button type="button" onClick={() => setShowC(!showC)} style={S.eyeBtn}>{showC ? "🙈" : "👁"}</button>
              </div>
            </div>
            <button type="submit" disabled={loading || !token} style={{ ...S.btn, opacity: !token ? 0.5 : 1 }}
              onMouseOver={e => { if (!loading && token) { (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-1px)"; (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 10px 28px rgba(201,123,142,0.48)"; }}}
              onMouseOut={e => { (e.currentTarget as HTMLButtonElement).style.transform = ""; (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 6px 20px rgba(201,123,142,0.38)"; }}>
              {loading ? "Salvando..." : "Salvar nova senha →"}
            </button>
          </form>

          <p style={S.foot}><Link href="/login" style={S.link}>← Voltar ao login</Link></p>
        </>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div style={S.page}>
      <div style={S.blob1} />
      <div style={S.blob2} />
      <div style={{ position: "absolute", top: 40, left: 40, fontSize: 28, opacity: 0.15, pointerEvents: "none" }}>✿</div>
      <div style={{ position: "absolute", bottom: 60, right: 60, fontSize: 22, opacity: 0.12, pointerEvents: "none" }}>✦</div>
      <div style={S.card}>
        <div style={S.logo}>
          <Link href="/" style={S.logoText}>Glossy</Link>
          <span style={S.logoSub}>🔐 Redefinir senha</span>
        </div>
        <Suspense fallback={<div style={S.box}><p style={{ textAlign: "center", color: "#9B8A8F" }}>Carregando...</p></div>}>
          <ResetForm />
        </Suspense>
        <p style={{ textAlign: "center", fontSize: "0.75rem", color: "#C0AEB3", marginTop: 20 }}>
          © {new Date().getFullYear()} Glossy · Todos os direitos reservados
        </p>
      </div>
    </div>
  );
}
