"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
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
  card: {
    width: "100%", maxWidth: 420,
    position: "relative" as const,
    zIndex: 1,
  },
  logo: {
    textAlign: "center" as const,
    marginBottom: 32,
  },
  logoText: {
    fontFamily: "'Playfair Display', serif",
    fontSize: 32, fontWeight: 700,
    color: "#C97B8E", textDecoration: "none",
    display: "block",
    letterSpacing: "-0.5px",
  },
  logoSub: {
    color: "#9B8A8F", fontSize: 13,
    marginTop: 6, display: "block",
  },
  box: {
    background: "white",
    borderRadius: 24,
    padding: "40px 36px",
    border: "1px solid #F0E0E5",
    boxShadow: "0 8px 40px rgba(201,123,142,0.12), 0 1px 2px rgba(0,0,0,0.04)",
  },
  title: {
    fontFamily: "'Playfair Display', serif",
    fontSize: "1.6rem", fontWeight: 700,
    color: "#2D2A2B", marginBottom: 28,
    textAlign: "center" as const,
  },
  field: { marginBottom: 18 },
  label: {
    display: "block",
    fontSize: "0.8rem", fontWeight: 600,
    color: "#7A6870", marginBottom: 6,
    letterSpacing: "0.3px",
    textTransform: "uppercase" as const,
  },
  input: {
    width: "100%",
    background: "#FBF5F7",
    border: "1.5px solid #EDD8DC",
    borderRadius: 12,
    padding: "13px 16px",
    fontSize: "0.9rem",
    color: "#2D2A2B",
    fontFamily: "inherit",
    outline: "none",
    transition: "border-color 0.2s, box-shadow 0.2s",
    boxSizing: "border-box" as const,
  },
  inputWrap: { position: "relative" as const },
  eyeBtn: {
    position: "absolute" as const,
    right: 14, top: "50%",
    transform: "translateY(-50%)",
    background: "none", border: "none",
    cursor: "pointer", color: "#9B8A8F",
    padding: 4, display: "flex", alignItems: "center",
    fontSize: 18,
  },
  error: {
    background: "#FFF0F0",
    border: "1px solid #FFD5D5",
    color: "#C0392B",
    borderRadius: 12, padding: "12px 16px",
    fontSize: "0.85rem", marginBottom: 20,
  },
  btn: {
    width: "100%",
    background: "linear-gradient(135deg, #C97B8E, #A85E72)",
    color: "white", fontWeight: 700, fontSize: "0.95rem",
    padding: "14px", borderRadius: 14,
    border: "none", cursor: "pointer",
    fontFamily: "inherit",
    boxShadow: "0 6px 20px rgba(201,123,142,0.38)",
    transition: "transform 0.2s, box-shadow 0.2s",
    marginTop: 8,
  },
  foot: {
    textAlign: "center" as const,
    fontSize: "0.85rem", color: "#9B8A8F",
    marginTop: 24,
  },
  link: { color: "#C97B8E", fontWeight: 600, textDecoration: "none" },
  divider: {
    display: "flex", alignItems: "center",
    gap: 12, margin: "24px 0",
    color: "#C9B0B6", fontSize: "0.78rem",
  },
  dividerLine: { flex: 1, height: 1, background: "#F0E0E5" },
};

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [focusedField, setFocusedField] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const result = await signIn("credentials", { email: email.trim(), password, redirect: false });
    if (result?.error) {
      setError("E-mail ou senha incorretos. Tente novamente.");
      setLoading(false);
    } else {
      router.push("/dashboard");
    }
  }

  const inputStyle = (field: string) => ({
    ...S.input,
    borderColor: focusedField === field ? "#C97B8E" : "#EDD8DC",
    boxShadow: focusedField === field ? "0 0 0 3px rgba(201,123,142,0.14)" : "none",
  });

  return (
    <div style={S.page}>
      <div style={S.blob1} />
      <div style={S.blob2} />

      {/* Flores decorativas sutis */}
      <div style={{ position: "absolute", top: 40, left: 40, fontSize: 28, opacity: 0.15, pointerEvents: "none" }}>✿</div>
      <div style={{ position: "absolute", bottom: 60, right: 60, fontSize: 22, opacity: 0.12, pointerEvents: "none" }}>✦</div>
      <div style={{ position: "absolute", top: "30%", right: 80, fontSize: 18, opacity: 0.1, pointerEvents: "none" }}>❋</div>

      <div style={S.card}>
        {/* Logo */}
        <div style={S.logo}>
          <Link href="/" style={S.logoText}>Glossy</Link>
          <span style={S.logoSub}>✨ Bem-vinda de volta</span>
        </div>

        {/* Card */}
        <div style={S.box}>
          <h1 style={S.title}>Entrar na sua conta</h1>

          {error && <div style={S.error}>{error}</div>}

          <form onSubmit={handleSubmit}>
            <div style={S.field}>
              <label style={S.label}>E-mail</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={inputStyle("email")}
                placeholder="seu@email.com"
                onFocus={() => setFocusedField("email")}
                onBlur={() => setFocusedField(null)}
                required
              />
            </div>

            <div style={S.field}>
              <label style={S.label}>Senha</label>
              <div style={S.inputWrap}>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ ...inputStyle("password"), paddingRight: 48 }}
                  placeholder="••••••••"
                  onFocus={() => setFocusedField("password")}
                  onBlur={() => setFocusedField(null)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={S.eyeBtn}
                >
                  {showPassword ? "🙈" : "👁"}
                </button>
              </div>
            </div>

            <div style={{ textAlign: "right", marginTop: -10, marginBottom: 4 }}>
              <Link href="/esqueci-senha" style={{ fontSize: "0.8rem", color: "#C97B8E", fontWeight: 600, textDecoration: "none" }}>
                Esqueci minha senha
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={S.btn}
              onMouseOver={e => { if (!loading) { (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-1px)"; (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 10px 28px rgba(201,123,142,0.48)"; }}}
              onMouseOut={e => { (e.currentTarget as HTMLButtonElement).style.transform = ""; (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 6px 20px rgba(201,123,142,0.38)"; }}
            >
              {loading ? "Entrando..." : "Entrar →"}
            </button>
          </form>

          <div style={S.divider}>
            <div style={S.dividerLine} />
            <span>ou</span>
            <div style={S.dividerLine} />
          </div>

          <p style={S.foot}>
            Não tem conta?{" "}
            <Link href="/cadastro" style={S.link}>
              Criar grátis
            </Link>
          </p>
        </div>

        <p style={{ textAlign: "center", fontSize: "0.75rem", color: "#C0AEB3", marginTop: 20 }}>
          © {new Date().getFullYear()} Glossy · Todos os direitos reservados
        </p>
      </div>
    </div>
  );
}
