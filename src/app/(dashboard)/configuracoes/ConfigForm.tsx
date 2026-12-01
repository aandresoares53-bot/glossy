"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";

export default function ConfigForm({ initialData }: {
  initialData: { name: string | null; studioName: string | null; phone: string | null; bio: string | null; address: string | null; slug: string | null };
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: initialData.name || "",
    studioName: initialData.studioName || "",
    phone: initialData.phone || "",
    bio: initialData.bio || "",
    address: initialData.address || "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
    router.refresh();
  }

  return (
    <div className="card-glossy p-6">
      <h2 className="font-semibold text-[#2D2A2B] text-lg mb-5">Perfil do estúdio</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="label-glossy">Seu nome</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-glossy" placeholder="Gabriela Santos" />
          </div>
          <div>
            <label className="label-glossy">Nome do estúdio</label>
            <input value={form.studioName} onChange={(e) => setForm({ ...form, studioName: e.target.value })} className="input-glossy" placeholder="Studio Gabi Nails" />
          </div>
          <div>
            <label className="label-glossy">WhatsApp</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-glossy" placeholder="(11) 99999-9999" />
          </div>
          <div>
            <label className="label-glossy">Endereço</label>
            <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="input-glossy" placeholder="Rua, Bairro, Cidade" />
          </div>
        </div>
        <div>
          <label className="label-glossy">Bio</label>
          <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="input-glossy h-20 resize-none" placeholder="Conta um pouco sobre você e seu estúdio..." />
        </div>
        {initialData.slug && (
          <div className="bg-[#F9EEF1] rounded-xl p-3 text-sm">
            <span className="text-[#9B8A8F]">Seu link: </span>
            <span className="text-[#C97B8E] font-medium">{process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/agenda/{initialData.slug}</span>
          </div>
        )}
        <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {success ? "Salvo!" : loading ? "Salvando..." : "Salvar alterações"}
        </button>
      </form>
    </div>
  );
}
