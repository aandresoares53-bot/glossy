"use client";

import { useState, useEffect } from "react";
import { formatCurrency, formatPhone } from "@/lib/utils";
import { Calendar, Clock, Check, ChevronLeft, MessageCircle } from "lucide-react";

type Service = { id: string; name: string; description: string | null; price: number; duration: number };
type WorkingHour = { dayOfWeek: number; startTime: string; endTime: string; lunchStart: string | null; lunchEnd: string | null };

const STEPS = ["Serviço", "Data", "Horário", "Seus dados", "Confirmação"];

export default function BookingFlow({
  userId, services, workingHours, nailDesignerPhone, nailDesignerName,
}: {
  userId: string;
  services: Service[];
  workingHours: WorkingHour[];
  nailDesignerPhone: string;
  nailDesignerName: string;
}) {
  const [step, setStep] = useState(0);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [availableTimes, setAvailableTimes] = useState<string[]>([]);
  const [loadingTimes, setLoadingTimes] = useState(false);
  const [clientInfo, setClientInfo] = useState({ name: "", phone: "", notes: "" });
  const [submitting, setSubmitting] = useState(false);
  const [booked, setBooked] = useState(false);

  const workingDays = workingHours.map((wh) => wh.dayOfWeek);

  useEffect(() => {
    if (!selectedService || !selectedDate) return;
    setLoadingTimes(true);
    const dateStr = selectedDate.toISOString().split("T")[0];
    fetch(`/api/appointments/available-times?userId=${userId}&serviceId=${selectedService.id}&date=${dateStr}`)
      .then((r) => r.json())
      .then((data) => {
        setAvailableTimes(data.times || []);
        setLoadingTimes(false);
      });
  }, [selectedService, selectedDate, userId]);

  function getDaysInMonth(year: number, month: number) {
    const days = [];
    const date = new Date(year, month, 1);
    while (date.getMonth() === month) {
      days.push(new Date(date));
      date.setDate(date.getDate() + 1);
    }
    return days;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth());
  const days = getDaysInMonth(calYear, calMonth);
  const firstDayOfWeek = new Date(calYear, calMonth, 1).getDay();

  async function handleBook() {
    if (!selectedService || !selectedDate || !selectedTime || !clientInfo.name || !clientInfo.phone) return;
    setSubmitting(true);

    const res = await fetch("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId,
        serviceId: selectedService.id,
        clientName: clientInfo.name,
        clientPhone: clientInfo.phone.replace(/\D/g, ""),
        clientNotes: clientInfo.notes,
        date: selectedDate.toISOString(),
        startTime: selectedTime,
      }),
    });

    setSubmitting(false);
    if (res.ok) setBooked(true);
  }

  if (booked) {
    const dateStr = selectedDate!.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
    const msg = encodeURIComponent(
      `Olá ${nailDesignerName}! Acabei de agendar:\n\n📋 Serviço: ${selectedService!.name}\n📅 Data: ${dateStr}\n⏰ Horário: ${selectedTime}\n👤 Nome: ${clientInfo.name}\n\nAguardo confirmação! 💅`
    );
    const waLink = `https://wa.me/55${nailDesignerPhone.replace(/\D/g, "")}?text=${msg}`;

    return (
      <div className="card-glossy p-8 text-center">
        <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <Check size={28} className="text-green-600" />
        </div>
        <h2 className="font-display text-2xl text-[#2D2A2B] mb-2">Agendamento realizado!</h2>
        <p className="text-[#9B8A8F] mb-6 text-sm">
          {selectedService!.name} · {selectedDate!.toLocaleDateString("pt-BR")} às {selectedTime}
        </p>
        <a href={waLink} target="_blank" rel="noopener noreferrer"
          className="btn-primary flex items-center justify-center gap-2 mx-auto max-w-xs">
          <MessageCircle size={18} />
          Confirmar no WhatsApp
        </a>
        <p className="text-xs text-[#9B8A8F] mt-4">
          Envie o comprovante para a nail designer confirmar seu horário.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Progress */}
      <div className="flex gap-1">
        {STEPS.map((s, i) => (
          <div key={s} className={`flex-1 h-1 rounded-full transition-colors ${i <= step ? "bg-[#C97B8E]" : "bg-[#F3E5E8]"}`} />
        ))}
      </div>
      <p className="text-sm text-[#9B8A8F] font-medium">Passo {step + 1}: {STEPS[step]}</p>

      {/* Step 0: Service */}
      {step === 0 && (
        <div className="space-y-3">
          <h2 className="font-display text-2xl text-[#2D2A2B]">Escolha o serviço</h2>
          {services.map((s) => (
            <button key={s.id} onClick={() => { setSelectedService(s); setStep(1); }}
              className={`w-full text-left card-glossy p-4 hover:border-[#C97B8E] transition-colors ${selectedService?.id === s.id ? "border-[#C97B8E]" : ""}`}>
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold text-[#2D2A2B]">{s.name}</p>
                  {s.description && <p className="text-xs text-[#9B8A8F] mt-1">{s.description}</p>}
                </div>
                <div className="text-right ml-4 shrink-0">
                  <p className="font-semibold text-[#C97B8E]">{formatCurrency(s.price)}</p>
                  <p className="text-xs text-[#9B8A8F] mt-1 flex items-center gap-1 justify-end">
                    <Clock size={11} />{s.duration} min
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Step 1: Date */}
      {step === 1 && (
        <div>
          <div className="flex items-center gap-3 mb-4">
            <button onClick={() => setStep(0)} className="text-[#9B8A8F]"><ChevronLeft size={20} /></button>
            <h2 className="font-display text-2xl text-[#2D2A2B]">Escolha a data</h2>
          </div>
          <div className="card-glossy p-4">
            <div className="flex justify-between items-center mb-4">
              <button onClick={() => { if (calMonth === 0) { setCalMonth(11); setCalYear(y => y - 1); } else setCalMonth(m => m - 1); }} className="text-[#9B8A8F] hover:text-[#C97B8E]">‹</button>
              <span className="font-semibold text-[#2D2A2B] capitalize">
                {new Date(calYear, calMonth).toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}
              </span>
              <button onClick={() => { if (calMonth === 11) { setCalMonth(0); setCalYear(y => y + 1); } else setCalMonth(m => m + 1); }} className="text-[#9B8A8F] hover:text-[#C97B8E]">›</button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-xs text-[#9B8A8F] mb-2">
              {["D","S","T","Q","Q","S","S"].map((d, i) => <div key={i}>{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {Array(firstDayOfWeek).fill(null).map((_, i) => <div key={`e${i}`} />)}
              {days.map((day) => {
                const isPast = day < today;
                const isWorkday = workingDays.includes(day.getDay());
                const isSelected = selectedDate?.toDateString() === day.toDateString();
                const disabled = isPast || !isWorkday;

                return (
                  <button key={day.toISOString()}
                    disabled={disabled}
                    onClick={() => { setSelectedDate(day); setSelectedTime(null); setStep(2); }}
                    className={`aspect-square rounded-xl text-sm font-medium transition-all ${
                      isSelected ? "bg-[#C97B8E] text-white" :
                      disabled ? "text-[#EDD8DC] cursor-not-allowed" :
                      "text-[#2D2A2B] hover:bg-[#F9EEF1]"
                    }`}>
                    {day.getDate()}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Time */}
      {step === 2 && (
        <div>
          <div className="flex items-center gap-3 mb-4">
            <button onClick={() => setStep(1)} className="text-[#9B8A8F]"><ChevronLeft size={20} /></button>
            <h2 className="font-display text-2xl text-[#2D2A2B]">Escolha o horário</h2>
          </div>
          <p className="text-sm text-[#9B8A8F] mb-4">
            {selectedDate!.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}
          </p>
          {loadingTimes ? (
            <p className="text-[#9B8A8F] text-center py-8">Carregando horários...</p>
          ) : availableTimes.length === 0 ? (
            <p className="text-[#9B8A8F] text-center py-8">Nenhum horário disponível neste dia.</p>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {availableTimes.map((time) => (
                <button key={time} onClick={() => { setSelectedTime(time); setStep(3); }}
                  className={`py-3 rounded-xl text-sm font-medium border transition-all ${
                    selectedTime === time
                      ? "bg-[#C97B8E] text-white border-[#C97B8E]"
                      : "bg-white text-[#2D2A2B] border-[#F3E5E8] hover:border-[#C97B8E]"
                  }`}>
                  {time}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Step 3: Client info */}
      {step === 3 && (
        <div>
          <div className="flex items-center gap-3 mb-4">
            <button onClick={() => setStep(2)} className="text-[#9B8A8F]"><ChevronLeft size={20} /></button>
            <h2 className="font-display text-2xl text-[#2D2A2B]">Seus dados</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="label-glossy">Nome completo *</label>
              <input value={clientInfo.name} onChange={(e) => setClientInfo({ ...clientInfo, name: e.target.value })} className="input-glossy" placeholder="Seu nome" />
            </div>
            <div>
              <label className="label-glossy">WhatsApp *</label>
              <input value={clientInfo.phone} onChange={(e) => setClientInfo({ ...clientInfo, phone: e.target.value })} className="input-glossy" placeholder="(11) 99999-9999" />
            </div>
            <div>
              <label className="label-glossy">Observações (opcional)</label>
              <textarea value={clientInfo.notes} onChange={(e) => setClientInfo({ ...clientInfo, notes: e.target.value })} className="input-glossy h-20 resize-none" placeholder="Ex: unha quebrada, alergia a..." />
            </div>
            <button
              onClick={() => { if (clientInfo.name && clientInfo.phone) setStep(4); }}
              disabled={!clientInfo.name || !clientInfo.phone}
              className="btn-primary w-full disabled:opacity-50">
              Continuar
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Confirmation */}
      {step === 4 && (
        <div>
          <div className="flex items-center gap-3 mb-4">
            <button onClick={() => setStep(3)} className="text-[#9B8A8F]"><ChevronLeft size={20} /></button>
            <h2 className="font-display text-2xl text-[#2D2A2B]">Confirmar agendamento</h2>
          </div>
          <div className="card-glossy p-5 space-y-3 mb-6">
            {[
              { label: "Serviço", value: selectedService!.name },
              { label: "Data", value: selectedDate!.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }) },
              { label: "Horário", value: selectedTime! },
              { label: "Duração", value: `${selectedService!.duration} minutos` },
              { label: "Valor", value: formatCurrency(selectedService!.price) },
              { label: "Nome", value: clientInfo.name },
              { label: "WhatsApp", value: formatPhone(clientInfo.phone) },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between text-sm">
                <span className="text-[#9B8A8F]">{label}</span>
                <span className="font-medium text-[#2D2A2B]">{value}</span>
              </div>
            ))}
          </div>
          <button onClick={handleBook} disabled={submitting} className="btn-primary w-full flex items-center justify-center gap-2">
            {submitting ? "Agendando..." : "Confirmar agendamento"}
          </button>
        </div>
      )}
    </div>
  );
}
