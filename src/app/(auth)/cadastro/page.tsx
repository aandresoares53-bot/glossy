"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Loader2 } from "lucide-react";

export default function CadastroPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    studioName: "",
    phone: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error || "Erro ao criar conta.");
      setLoading(false);
    } else {
      router.push("/login?registered=true");
    }
  }

  return (
    <div className="min-h-screen bg-[#FDF8F6] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <Link href="/" className="font-display text-3xl text-[#C97B8E]">Glossy</Link>
          <p className="text-[#9B8A8F] mt-2 text-sm">30 dias grátis para começar ✨</p>
        </div>

        <div className="card-glossy p-8">
          <h1 className="font-display text-2xl text-[#2D2A2B] mb-6">Criar sua conta</h1>

          {error && (
            <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl mb-4 border border-red-100">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label-glossy">Seu nome completo</label>
              <input name="name" value={form.name} onChange={handleChange} className="input-glossy" placeholder="Gabriela Santos" required />
            </div>

            <div>
              <label className="label-glossy">Nome do estúdio (opcional)</label>
              <input name="studioName" value={form.studioName} onChange={handleChange} className="input-glossy" placeholder="Studio Gabi Nails" />
            </div>

            <div>
              <label className="label-glossy">WhatsApp</label>
              <input name="phone" value={form.phone} onChange={handleChange} className="input-glossy" placeholder="(11) 99999-9999" />
            </div>

            <div>
              <label className="label-glossy">E-mail</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} className="input-glossy" placeholder="seu@email.com" required />
            </div>

            <div>
              <label className="label-glossy">Senha</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  className="input-glossy pr-12"
                  placeholder="Mínimo 6 caracteres"
                  minLength={6}
                  required
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9B8A8F]">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 mt-2">
              {loading ? <Loader2 size={18} className="animate-spin" /> : null}
              {loading ? "Criando conta..." : "Criar conta grátis"}
            </button>
          </form>

          <p className="text-center text-sm text-[#9B8A8F] mt-6">
            Já tem conta?{" "}
            <Link href="/login" className="text-[#C97B8E] font-medium hover:underline">Entrar</Link>
          </p>
        </div>

        <p className="text-center text-xs text-[#9B8A8F] mt-4">
          Ao criar sua conta você concorda com nossos termos de uso.
        </p>
      </div>
    </div>
  );
}
