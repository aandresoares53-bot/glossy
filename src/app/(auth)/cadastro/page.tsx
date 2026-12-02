"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";

const S = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #FDF8F6 0%, #F9EEF1 50%, #FDF8F6 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "2rem 1.5rem",
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    position: "relative" as const,
    overflow: "hidden",
  },
  blob1: {
    position: "absolute" as const,
    top: -120, right: -100,
    width: 450, height: 450,
    background: "radial-gradient(circle, rgba(201,123,142,0.13) 0%, transparent 70%)",
    borderRadius: "50%", pointerEvents: "none" as const,
  },
  blob2: {
    position: "absolute" as const,
    bottom: -100, left: -100,
    width: 400, height: 400,
    background: "radial-gradient(circle, rgba(201,123,142,0.09) 0%, transparent 70%)",
    borderRadius: "50%", pointerEvents: "none" as const,
  },
  card: {
    width: "100%", maxWidth: 440,
    position: "relative" as const,
    zIndex: 1,
  },
  logo: {
    textAlign: "center" as const,
    marginBottom: 28,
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
  trialBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    background: "linear-gradient(135deg, #FEF0F3, #F9E8EC)",
    color: "#C97B8E",
    fontSize: 12, fontWeight: 700,
    padding: "6px 16px",
    borderRadius: 100,
    border: "1px solid #EDD8DC",
    marginBottom: 20,
    letterSpacing: "0.3px",
  },
  box: {
    background: "white",
    borderRadius: 24,
    padding: "36px 32px",
    border: "1px solid #F0E0E5",
    boxShadow: "0 8px 40px rgba(201,123,142,0.12), 0 1px 2px rgba(0,0,0,0.04)",
  },
  title: {
    fontFamily: "'Playfair Display', serif",
    fontSize: "1.5rem", fontWeight: 700,
    color: "#2D2A2B", marginBottom: 24,
    textAlign: "center" as const,
  },
  grid2: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 14,
    marginBottom: 14,
  },
  field: { marginBottom: 14 },
  label: {
    display: "block",
    fontSize: "0.78rem", fontWeight: 600,
    color: "#7A6870", marginBottom: 6,
    letterSpacing: "0.3px",
    textTransform: "uppercase" as const,
  },
  input: {
    width: "100%",
    background: "#FBF5F7",
    border: "1.5px solid #EDD8DC",
    borderRadius: 12,
    padding: "12px 14px",
    fontSize: "0.875rem",
    color: "#2D2A2B",
    fontFamily: "inherit",
    outline: "none",
    transition: "border-color 0.2s, box-shadow 0.2s",
    boxSizing: "border-box" as const,
  },
  inputWrap: { position: "relative" as const },
  eyeBtn: {
    position: "absolute" as const,
    right: 12, top: "50%",
    transform: "translateY(-50%)",
    background: "none", border: "none",
    cursor: "pointer", color: "#9B8A8F",
    padding: 4, display: "flex", alignItems: "center",
    fontSize: 16,
  },
  error: {
    background: "#FFF0F0",
    border: "1px solid #FFD5D5",
    color: "#C0392B",
    borderRadius: 12, padding: "12px 16px",
    fontSize: "0.85rem", marginBottom: 18,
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
    marginTop: 6,
  },
  benefits: {
    display: "flex",
    gap: 16,
    justifyContent: "center",
    flexWrap: "wrap" as const,
    marginBottom: 24,
    padding: "14px 0",
    borderBottom: "1px solid #F3E5E8",
  },
  benefit: {
    display: "flex", alignItems: "center",
    gap: 5, fontSize: "0.78rem",
    color: "#7A6870", fontWeight: 500,
  },
  foot: {
    textAlign: "center" as const,
    fontSize: "0.85rem", color: "#9B8A8F",
    marginTop: 20,
  },
  link: { color: "#C97B8E", fontWeight: 600, textDecoration: "none" },
};

export default function CadastroPage() {
  return (
    <Suspense>
      <CadastroForm />
    </Suspense>
  );
}

function CadastroForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [form, setForm] = useState({ name: "", email: "", password: "", studioName: "", phone: "" });
  const [ref, setRef] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [focusedField, setFocusedField] = useState<string | null>(null);

  useEffect(() => {
    const r = searchParams.get("ref");
    if (r) setRef(r);
  }, [searchParams]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const trimmedForm = { ...form, email: form.email.trim() };
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...trimmedForm, ref }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Erro ao criar conta.");
      setLoading(false);
      return;
    }
    const result = await signIn("credentials", {
      email: trimmedForm.email,
      password: form.password,
      redirect: false,
    });
    if (result?.error) {
      setError("Conta criada! Faça login para continuar.");
      setLoading(false);
      router.push("/login");
    } else {
      router.push("/dashboard");
    }
  }

  const inputStyle = (field: string) => ({
    ...S.input,
    borderColor: focusedField === field ? "#C97B8E" : "#EDD8DC",
    boxShadow: focusedField === field ? "0 0 0 3px rgba(201,123,142,0.14)" : "none",
  });

  const fp = (f: string) => ({ onFocus: () => setFocusedField(f), onBlur: () => setFocusedField(null) });

  return (
    <div style={S.page}>
      <div style={S.blob1} />
      <div style={S.blob2} />
      <div style={{ position: "absolute", top: 50, left: 50, fontSize: 26, opacity: 0.13, pointerEvents: "none" }}>✿</div>
      <div style={{ position: "absolute", bottom: 70, right: 70, fontSize: 20, opacity: 0.1, pointerEvents: "none" }}>✦</div>

      <div style={S.card}>
        {/* Logo */}
        <div style={S.logo}>
          <Link href="/" style={S.logoText}>Glossy</Link>
          <span style={S.logoSub}>Sistema de agendamento para nail designers</span>
          <div style={{ marginTop: 12 }}>
            <span style={S.trialBadge}>✦ 30 dias grátis para começar</span>
          </div>
          {ref && (
            <div style={{ marginTop: 8, fontSize: "0.75rem", color: "#9B8A8F", textAlign: "center" }}>
              🎁 Você foi indicada por uma colega
            </div>
          )}
        </div>

        {/* Card */}
        <div style={S.box}>
          <h1 style={S.title}>Criar sua conta</h1>

          {/* Benefits strip */}
          <div style={S.benefits}>
            {["Sem cartão de crédito", "Cancele quando quiser", "Suporte via WhatsApp"].map((b) => (
              <div key={b} style={S.benefit}>
                <span style={{ color: "#C97B8E" }}>✓</span> {b}
              </div>
            ))}
          </div>

          {error && <div style={S.error}>{error}</div>}

          <form onSubmit={handleSubmit}>
            {/* Nome + Studio em grid */}
            <div style={S.grid2}>
              <div>
                <label style={S.label}>Seu nome</label>
                <input
                  name="name" value={form.name} onChange={handleChange}
                  style={inputStyle("name")} placeholder="Gabriela" required
                  {...fp("name")}
                />
              </div>
              <div>
                <label style={S.label}>Nome do estúdio</label>
                <input
                  name="studioName" value={form.studioName} onChange={handleChange}
                  style={inputStyle("studioName")} placeholder="Studio Gabi (opcional)"
                  {...fp("studioName")}
                />
              </div>
            </div>

            <div style={S.field}>
              <label style={S.label}>WhatsApp</label>
              <input
                name="phone" value={form.phone} onChange={handleChange}
                style={inputStyle("phone")} placeholder="(11) 99999-9999"
                {...fp("phone")}
              />
            </div>

            <div style={S.field}>
              <label style={S.label}>E-mail</label>
              <input
                type="email" name="email" value={form.email} onChange={handleChange}
                style={inputStyle("email")} placeholder="seu@email.com" required
                {...fp("email")}
              />
            </div>

            <div style={S.field}>
              <label style={S.label}>Senha</label>
              <div style={S.inputWrap}>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password" value={form.password} onChange={handleChange}
                  style={{ ...inputStyle("password"), paddingRight: 44 }}
                  placeholder="Mínimo 6 caracteres"
                  minLength={6} required
                  {...fp("password")}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} style={S.eyeBtn}>
                  {showPassword ? "🙈" : "👁"}
                </button>
              </div>
            </div>

            <button
              type="submit" disabled={loading} style={S.btn}
              onMouseOver={e => { if (!loading) { (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-1px)"; (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 10px 28px rgba(201,123,142,0.48)"; }}}
              onMouseOut={e => { (e.currentTarget as HTMLButtonElement).style.transform = ""; (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 6px 20px rgba(201,123,142,0.38)"; }}
            >
              {loading ? "Criando conta..." : "Criar conta grátis →"}
            </button>
          </form>

          <p style={S.foot}>
            Já tem conta?{" "}
            <Link href="/login" style={S.link}>Entrar</Link>
          </p>
        </div>

        <p style={{ textAlign: "center", fontSize: "0.72rem", color: "#C0AEB3", marginTop: 16 }}>
          Ao criar sua conta você concorda com nossos{" "}
          <span style={{ color: "#C97B8E", cursor: "pointer" }}>termos de uso</span>
        </p>
      </div>
    </div>
  );
}
