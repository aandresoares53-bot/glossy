"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";

const DAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

type WorkingHour = {
  id: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  lunchStart: string | null;
  lunchEnd: string | null;
  isActive: boolean;
};

export default function HorariosForm({ workingHours }: { workingHours: WorkingHour[] }) {
  const router = useRouter();
  const [hours, setHours] = useState(
    workingHours.length > 0
      ? workingHours
      : [1,2,3,4,5,6].map((d) => ({
          id: "", dayOfWeek: d, startTime: "09:00", endTime: "18:00",
          lunchStart: "12:00", lunchEnd: "13:00", isActive: true,
        }))
  );
  const [loading, setLoading] = useState(false);

  function update(dayOfWeek: number, field: string, value: string | boolean) {
    setHours(hours.map((h) => h.dayOfWeek === dayOfWeek ? { ...h, [field]: value } : h));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/working-hours", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workingHours: hours }),
    });
    setLoading(false);
    router.refresh();
  }

  const displayedDays = [1,2,3,4,5,6,0].map((d) => {
    const existing = hours.find((h) => h.dayOfWeek === d);
    return existing || { id: "", dayOfWeek: d, startTime: "09:00", endTime: "18:00", lunchStart: "12:00", lunchEnd: "13:00", isActive: false };
  });

  return (
    <div className="card-glossy p-6">
      <h2 className="font-semibold text-[#2D2A2B] text-lg mb-5">Horários de atendimento</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        {displayedDays.map((day) => (
          <div key={day.dayOfWeek} className={`p-4 rounded-xl border transition-colors ${day.isActive ? "border-[#EDD8DC] bg-white" : "border-[#F3E5E8] bg-[#FDF8F6]"}`}>
            <div className="flex items-center justify-between mb-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={day.isActive}
                  onChange={(e) => {
                    const existing = hours.find((h) => h.dayOfWeek === day.dayOfWeek);
                    if (existing) {
                      update(day.dayOfWeek, "isActive", e.target.checked);
                    } else {
                      setHours([...hours, { ...day, isActive: e.target.checked }]);
                    }
                  }}
                  className="w-4 h-4 accent-[#C97B8E]"
                />
                <span className="font-medium text-[#2D2A2B]">{DAYS[day.dayOfWeek]}</span>
              </label>
            </div>
            {day.isActive && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <label className="text-xs text-[#9B8A8F] mb-1 block">Início</label>
                  <input type="time" value={day.startTime} onChange={(e) => update(day.dayOfWeek, "startTime", e.target.value)} className="input-glossy text-sm py-2" />
                </div>
                <div>
                  <label className="text-xs text-[#9B8A8F] mb-1 block">Término</label>
                  <input type="time" value={day.endTime} onChange={(e) => update(day.dayOfWeek, "endTime", e.target.value)} className="input-glossy text-sm py-2" />
                </div>
                <div>
                  <label className="text-xs text-[#9B8A8F] mb-1 block">Almoço início</label>
                  <input type="time" value={day.lunchStart || ""} onChange={(e) => update(day.dayOfWeek, "lunchStart", e.target.value)} className="input-glossy text-sm py-2" />
                </div>
                <div>
                  <label className="text-xs text-[#9B8A8F] mb-1 block">Almoço fim</label>
                  <input type="time" value={day.lunchEnd || ""} onChange={(e) => update(day.dayOfWeek, "lunchEnd", e.target.value)} className="input-glossy text-sm py-2" />
                </div>
              </div>
            )}
          </div>
        ))}
        <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {loading ? "Salvando..." : "Salvar horários"}
        </button>
      </form>
    </div>
  );
}
