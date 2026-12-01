"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X, Loader2 } from "lucide-react";

export default function ServicoForm({ label = "Novo serviço", serviceId, initial }: {
  label?: string;
  serviceId?: string;
  initial?: { name: string; description: string; price: number; duration: number; active: boolean };
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: initial?.name || "",
    description: initial?.description || "",
    price: initial?.price?.toString() || "",
    duration: initial?.duration?.toString() || "60",
    active: initial?.active ?? true,
  });

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const method = serviceId ? "PUT" : "POST";
    const url = serviceId ? `/api/services/${serviceId}` : "/api/services";

    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, price: parseFloat(form.price), duration: parseInt(form.duration) }),
    });

    setLoading(false);
    setOpen(false);
    router.refresh();
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-primary flex items-center gap-2 text-sm">
        <Plus size={16} />
        {label}
      </button>

      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-end md:items-center justify-center z-50 p-4">
          <div className="card-glossy w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-display text-xl text-[#2D2A2B]">
                {serviceId ? "Editar serviço" : "Novo serviço"}
              </h2>
              <button onClick={() => setOpen(false)} className="text-[#9B8A8F]"><X size={20} /></button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label-glossy">Nome do serviço *</label>
                <input name="name" value={form.name} onChange={handleChange} className="input-glossy" placeholder="Ex: Alongamento em Fibra de Vidro" required />
              </div>
              <div>
                <label className="label-glossy">Descrição</label>
                <textarea name="description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-glossy resize-none h-20" placeholder="Descreva o serviço..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-glossy">Preço (R$) *</label>
                  <input type="number" name="price" value={form.price} onChange={handleChange} className="input-glossy" placeholder="150.00" step="0.01" min="0" required />
                </div>
                <div>
                  <label className="label-glossy">Duração (min) *</label>
                  <input type="number" name="duration" value={form.duration} onChange={handleChange} className="input-glossy" placeholder="60" min="15" step="15" required />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <input type="checkbox" id="active" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="w-4 h-4 accent-[#C97B8E]" />
                <label htmlFor="active" className="text-sm text-[#2D2A2B]">Serviço ativo</label>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setOpen(false)} className="btn-secondary flex-1">Cancelar</button>
                <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
                  {loading && <Loader2 size={16} className="animate-spin" />}
                  {loading ? "Salvando..." : "Salvar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
