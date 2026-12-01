"use client";

import { useState } from "react";
import Link from "next/link";

const S = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #FDF8F6 0%, #F9EEF1 50%, #FDF8F6 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "1.5rem",
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    position: "relative" as const,
    overflow: "hidden",
  },
  blob1: {
    position: "absolute" as const,
    top: -100, right: -100,
    width: 400, height: 400,
    background: "radial-gradient(circle, rgba(201,123,142,0.14) 0%, transparent 70%)",
    borderRadius: "50%", pointerEvents: "none" as const,
  },
  blob2: {
    position: "absolute" as const,
    bottom: -80, left: -80,
    width: 350, height: 350,
    background: "radial-gradient(circle, rgba(201,123,142,0.09) 0%, transparent 70%)",
    borderRadius: "50%", pointerEvents: "none" as const,
  },
  card: { width: "100%", maxWidth: 420, position: "relative" as const, zIndex: 1 },
  logo: { textAlign: "center" as const, marginBottom: 32 },
  logoText: {
    fontFamily: "'Playfair Display', serif",
    fontSize: 32, fontWeight: 700,
    color: "#C97B8E", textDecoration: "none",
    display: "block", letterSpacing: "-0.5px",
  },
  logoSub: { color: "#9B8A8F", fontSize: 13, marginTop: 6, display: "block" },
  box: {
    background: "white",
    borderRadius: 24,
    padding: "40px 36px",
    border: "1px solid #F0E0E5",
    boxShadow: "0 8px 40px rgba(201,123,142,0.12), 0 1px 2px rgba(0,0,0,0.04)",
  },
  title: {
    fontFamily: "'Playfair Display', serif",
    fontSize: "1.5rem", fontWeight: 700,
    color: "#2D2A2B", marginBottom: 10,
    textAlign: "center" as const,
  },
  subtitle: {
    color: "#9B8A8F", fontSize: "0.875rem",
    textAlign: "center" as const, lineHeight: 1.6,
    marginBottom: 28,
  },
  field: { marginBottom: 18 },
  label: {
    display: "block", fontSize: "0.8rem", fontWeight: 600,
    color: "#7A6870", marginBottom: 6, letterSpacing: "0.3px",
    textTransform: "uppercase" as const,
  },
  input: (focused: boolean): React.CSSProperties => ({
    width: "100%",
    background: "#FBF5F7",
    border: focused ? "1.5px solid #C97B8E" : "1.5px solid #EDD8DC",
    borderRadius: 12, padding: "13px 16px",
    fontSize: "0.9rem", color: "#2D2A2B",
    fontFamily: "inherit", outline: "none",
    transition: "border-color 0.2s, box-shadow 0.2s",
    boxShadow: focused ? "0 0 0 3px rgba(201,123,142,0.14)" : "none",
    boxSizing: "border-box" as const,
  }),
  error: {
    background: "#FFF0F0", border: "1px solid #FFD5D5",
    color: "#C0392B", borderRadius: 12,
    padding: "12px 16px", fontSize: "0.85rem", marginBottom: 20,
  },
  success: {
    background: "#F0FFF4", border: "1px solid #A3E6B8",
    color: "#1E7A42", borderRadius: 16,
    padding: "24px 20px", textAlign: "center" as const,
  },
  btn: {
    width: "100%",
    background: "linear-gradient(135deg, #C97B8E, #A85E72)",
    color: "white", fontWeight: 700, fontSize: "0.95rem",
    padding: "14px", borderRadius: 14, border: "none",
    cursor: "pointer", fontFamily: "inherit",
    boxShadow: "0 6px 20px rgba(201,123,142,0.38)",
    transition: "transform 0.2s, box-shadow 0.2s",
    marginTop: 8,
  },
  foot: { textAlign: "center" as const, fontSize: "0.85rem", color: "#9B8A8F", marginTop: 24 },
  link: { color: "#C97B8E", fontWeight: 600, textDecoration: "none" },
};

export default function EsqueciSenhaPage() {
  const [email, setEmail] = useState("");
  const [focused, setFocused] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Erro ao enviar e-mail"); setLoading(false); return; }
      setSent(true);
    } catch {
      setError("Erro de conexão. Tente novamente.");
    }
    setLoading(false);
  }

  return (
    <div style={S.page}>
      <div style={S.blob1} />
      <div style={S.blob2} />
      <div style={{ position: "absolute", top: 40, left: 40, fontSize: 28, opacity: 0.15, pointerEvents: "none" }}>✿</div>
      <div style={{ position: "absolute", bottom: 60, right: 60, fontSize: 22, opacity: 0.12, pointerEvents: "none" }}>✦</div>

      <div style={S.card}>
        <div style={S.logo}>
          <Link href="/" style={S.logoText}>Glossy</Link>
          <span style={S.logoSub}>🔑 Recuperar acesso</span>
        </div>

        <div style={S.box}>
          {sent ? (
            <div style={S.success}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>📬</div>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.3rem", color: "#1E7A42", marginBottom: 10 }}>
                E-mail enviado!
              </h2>
              <p style={{ color: "#2D6A45", fontSize: "0.875rem", lineHeight: 1.6, marginBottom: 20 }}>
                Enviamos um link para <strong>{email}</strong>. Verifique sua caixa de entrada (e a pasta de spam).
              </p>
              <Link href="/login" style={{ ...S.link, fontSize: "0.875rem" }}>← Voltar ao login</Link>
            </div>
          ) : (
            <>
              <h1 style={S.title}>Esqueceu sua senha?</h1>
              <p style={S.subtitle}>
                Digite seu e-mail abaixo e enviaremos um link para você criar uma nova senha.
              </p>

              {error && <div style={S.error}>{error}</div>}

              <form onSubmit={handleSubmit}>
                <div style={S.field}>
                  <label style={S.label}>E-mail</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={S.input(focused)}
                    placeholder="seu@email.com"
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  style={S.btn}
                  onMouseOver={e => { if (!loading) { (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-1px)"; (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 10px 28px rgba(201,123,142,0.48)"; }}}
                  onMouseOut={e => { (e.currentTarget as HTMLButtonElement).style.transform = ""; (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 6px 20px rgba(201,123,142,0.38)"; }}
                >
                  {loading ? "Enviando..." : "Enviar link de recuperação →"}
                </button>
              </form>

              <p style={S.foot}>
                Lembrou a senha?{" "}
                <Link href="/login" style={S.link}>Entrar</Link>
              </p>
            </>
          )}
        </div>

        <p style={{ textAlign: "center", fontSize: "0.75rem", color: "#C0AEB3", marginTop: 20 }}>
          © {new Date().getFullYear()} Glossy · Todos os direitos reservados
        </p>
      </div>
    </div>
  );
}
