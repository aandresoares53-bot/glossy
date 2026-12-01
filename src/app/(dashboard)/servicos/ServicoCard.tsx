"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Scissors, Clock, Edit2, Trash2 } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import ServicoForm from "./ServicoForm";

export default function ServicoCard({ service }: {
  service: {
    id: string; name: string; description: string | null; price: number;
    duration: number; active: boolean;
  };
}) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!confirm(`Excluir "${service.name}"?`)) return;
    setDeleting(true);
    await fetch(`/api/services/${service.id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className={`card-glossy p-5 ${!service.active ? "opacity-60" : ""}`}>
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 bg-[#F9EEF1] rounded-xl flex items-center justify-center">
            <Scissors size={16} className="text-[#C97B8E]" />
          </div>
          <div>
            <h3 className="font-semibold text-[#2D2A2B] text-sm">{service.name}</h3>
            {!service.active && <span className="text-xs text-[#9B8A8F]">Inativo</span>}
          </div>
        </div>
        <div className="flex gap-1">
          <ServicoForm
            serviceId={service.id}
            label=""
            initial={{ name: service.name, description: service.description || "", price: service.price, duration: service.duration, active: service.active }}
          />
          <button onClick={handleDelete} disabled={deleting} className="p-2 text-[#9B8A8F] hover:text-red-500 transition-colors">
            <Trash2 size={16} />
          </button>
        </div>
      </div>
      {service.description && (
        <p className="text-xs text-[#9B8A8F] mb-3 line-clamp-2">{service.description}</p>
      )}
      <div className="flex items-center justify-between">
        <span className="font-semibold text-[#C97B8E]">{formatCurrency(service.price)}</span>
        <span className="flex items-center gap-1 text-xs text-[#9B8A8F]">
          <Clock size={12} />
          {service.duration} min
        </span>
      </div>
    </div>
  );
}
