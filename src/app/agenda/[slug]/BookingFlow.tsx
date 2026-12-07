"use client";

import { useState, useEffect } from "react";
import { formatCurrency, formatPhone } from "@/lib/utils";
import { PixQrCode } from "./PixQrCode";

type Service = { id: string; name: string; description: string | null; price: number; duration: number; imageUrl?: string | null };
type WorkingHour = { dayOfWeek: number; startTime: string; endTime: string; lunchStart: string | null; lunchEnd: string | null };

const STEPS = ["Serviço", "Data", "Horário", "Seus dados", "Confirmação", "Pagamento"];
const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MONTHS_PT = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];

function serviceEmoji(name: string) {
  const n = name.toLowerCase();
  if (n.includes("gel")) return "💅";
  if (n.includes("fibra") || n.includes("acrílico") || n.includes("acrilico")) return "✨";
  if (n.includes("encapsul")) return "💎";
  if (n.includes("baby boomer") || n.includes("ombré") || n.includes("ombre")) return "🌸";
  if (n.includes("manutenção") || n.includes("manutencao")) return "🔧";
  if (n.includes("remoção") || n.includes("remocao")) return "🧹";
  if (n.includes("nail art") || n.includes("arte")) return "🎨";
  if (n.includes("spa") || n.includes("hidratação")) return "🌿";
  if (n.includes("francesa")) return "🤍";
  if (n.includes("cutilagem") || n.includes("manicure")) return "💆";
  return "💅";
}

function PixCopyButton({ pixKey }: { pixKey: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button onClick={async () => { await navigator.clipboard.writeText(pixKey); setCopied(true); setTimeout(() => setCopied(false), 2500); }}
      style={{ background: "linear-gradient(135deg, #C97B8E, #A85E72)", color: "white", border: "none", borderRadius: 12, padding: "12px 16px", fontSize: "0.85rem", fontWeight: 700, cursor: "pointer", fontFamily: "inherit", flexShrink: 0, boxShadow: "0 4px 14px rgba(201,123,142,0.3)", whiteSpace: "nowrap" }}>
      {copied ? "✓ Copiado" : "Copiar"}
    </button>
  );
}

export default function BookingFlow({ userId, services, workingHours, nailDesignerPhone, nailDesignerName, blockedDates = [], pixKey, cancellationPolicy }: {
  userId: string; services: Service[]; workingHours: WorkingHour[]; nailDesignerPhone: string; nailDesignerName: string; blockedDates?: string[]; pixKey?: string | null; cancellationPolicy?: string | null;
}) {
  // Usa a chave PIX cadastrada ou o telefone como fallback
  const effectivePixKey = pixKey || (nailDesignerPhone ? nailDesignerPhone.replace(/\D/g, "") : null);
  const [step, setStep] = useState(0);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [availableTimes, setAvailableTimes] = useState<string[]>([]);
  const [loadingTimes, setLoadingTimes] = useState(false);
  const [clientInfo, setClientInfo] = useState({ name: "", phone: "", notes: "" });
  const [focused, setFocused] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [booked, setBooked] = useState(false);
  const [paidViaPix, setPaidViaPix] = useState(false);
  const [cancelToken, setCancelToken] = useState<string | null>(null);
  const [bookedId, setBookedId] = useState<string | null>(null);

  const [nextAvailableDate, setNextAvailableDate] = useState<string | null>(null);
  const [loadingNext, setLoadingNext] = useState(false);
  const [waitlistForm, setWaitlistForm] = useState({ name: "", phone: "" });
  const [waitlistDone, setWaitlistDone] = useState(false);
  const [waitlistLoading, setWaitlistLoading] = useState(false);

  const workingDays = workingHours.map((wh) => wh.dayOfWeek);

  useEffect(() => {
    if (!selectedService || !selectedDate) return;
    setLoadingTimes(true);
    const dateStr = selectedDate.toISOString().split("T")[0];
    fetch(`/api/appointments/available-times?userId=${userId}&serviceId=${selectedService.id}&date=${dateStr}`)
      .then((r) => r.json())
      .then((data) => { setAvailableTimes(data.times || []); setLoadingTimes(false); });
  }, [selectedService, selectedDate, userId]);

  useEffect(() => {
    if (!selectedService) return;
    setNextAvailableDate(null);
    setLoadingNext(true);
    fetch(`/api/appointments/next-available?userId=${userId}&serviceId=${selectedService.id}`)
      .then((r) => r.json())
      .then((data) => { setNextAvailableDate(data.date || null); setLoadingNext(false); });
  }, [selectedService, userId]);

  function getDaysInMonth(year: number, month: number) {
    const days: Date[] = [];
    const date = new Date(year, month, 1);
    while (date.getMonth() === month) { days.push(new Date(date)); date.setDate(date.getDate() + 1); }
    return days;
  }

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth());
  const days = getDaysInMonth(calYear, calMonth);
  const firstDayOfWeek = new Date(calYear, calMonth, 1).getDay();

  async function handleBook(fromPix = false) {
    if (!selectedService || !selectedDate || !selectedTime || !clientInfo.name || !clientInfo.phone) return;
    setSubmitting(true);
    const res = await fetch("/api/appointments", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, serviceId: selectedService.id, clientName: clientInfo.name, clientPhone: clientInfo.phone.replace(/\D/g, ""), clientNotes: clientInfo.notes, date: selectedDate.toISOString(), startTime: selectedTime }),
    });
    setSubmitting(false);
    if (res.ok) {
      const data = await res.json();
      setCancelToken(data.cancelToken || null);
      setBookedId(data.id || null);
      setPaidViaPix(fromPix);
      setBooked(true);
    }
  }

  // Shared styles
  const inp = (f: string): React.CSSProperties => ({ width: "100%", background: "#FBF5F7", borderRadius: 14, padding: "13px 16px", fontSize: "1rem", color: "#2D2A2B", fontFamily: "inherit", outline: "none", border: focused === f ? "2px solid #C97B8E" : "2px solid #EDD8DC", boxShadow: focused === f ? "0 0 0 4px rgba(201,123,142,0.12)" : "none", transition: "all 0.2s", boxSizing: "border-box" });
  const fp = (f: string) => ({ onFocus: () => setFocused(f), onBlur: () => setFocused(null) });
  const lbl: React.CSSProperties = { display: "block", fontSize: "0.75rem", fontWeight: 700, color: "#7A6870", textTransform: "uppercase", letterSpacing: "0.6px", marginBottom: 7 };

  if (services.length === 0) {
    return (
      <div style={{ background: "white", borderRadius: 24, padding: "48px 24px", textAlign: "center", border: "1px solid #F0E0E5", boxShadow: "0 4px 20px rgba(0,0,0,0.06)" }}>
        <div style={{ fontSize: 56, marginBottom: 16 }}>💅</div>
        <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.4rem", fontWeight: 700, color: "#2D2A2B", marginBottom: 8 }}>Em breve!</h3>
        <p style={{ color: "#9B8A8F", fontSize: "0.9rem", lineHeight: 1.6 }}>
          {nailDesignerName} ainda está configurando os serviços.<br />
          Entre em contato pelo WhatsApp para agendar.
        </p>
        {nailDesignerPhone && (
          <a href={`https://wa.me/55${nailDesignerPhone.replace(/\D/g,"")}`} target="_blank" rel="noopener noreferrer"
            style={{ display: "inline-flex", alignItems: "center", gap: 8, marginTop: 24, background: "#25D366", color: "white", fontWeight: 700, fontSize: "0.95rem", padding: "13px 28px", borderRadius: 14, textDecoration: "none", boxShadow: "0 4px 14px rgba(37,211,102,0.3)" }}>
            💬 Falar no WhatsApp
          </a>
        )}
      </div>
    );
  }

  if (booked) {
    const dateStr = selectedDate!.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });

    const cancelUrl = cancelToken && bookedId
      ? `${typeof window !== "undefined" ? window.location.origin : ""}/agenda/cancelar/${cancelToken}?appointmentId=${bookedId}`
      : null;
    const cancelNote = cancelUrl ? `\n\n🔗 Link para cancelar (caso precise): ${cancelUrl}` : "";

    const msgNormal = encodeURIComponent(`Olá ${nailDesignerName}! Acabei de agendar:\n\n📋 Serviço: ${selectedService!.name}\n📅 Data: ${dateStr}\n⏰ Horário: ${selectedTime}\n👤 Nome: ${clientInfo.name}\n\nAguardo confirmação! 💅${cancelNote}`);
    const depositAmount = Math.round(selectedService!.price * 0.3 * 100) / 100;
    const msgPix = encodeURIComponent(`Olá ${nailDesignerName}! Acabei de agendar e paguei o sinal via PIX. Seguem os dados:\n\n📋 Serviço: ${selectedService!.name}\n📅 Data: ${dateStr}\n⏰ Horário: ${selectedTime}\n👤 Nome: ${clientInfo.name}\n💰 Sinal pago (30%): ${formatCurrency(depositAmount)}\n\nSegue o comprovante do PIX! ✅${cancelNote}`);
    const cleanPhone = nailDesignerPhone.replace(/\D/g, "");
    const waLink = cleanPhone ? `https://wa.me/55${cleanPhone}?text=${paidViaPix ? msgPix : msgNormal}` : null;

    const rescheduleUrl = cancelToken && bookedId
      ? `${typeof window !== "undefined" ? window.location.origin : ""}/agenda/reagendar?id=${bookedId}&token=${cancelToken}`
      : null;

    // Google Calendar link
    const gcalStart = selectedDate && selectedTime ? (() => {
      const [h, m] = selectedTime.split(":").map(Number);
      const d = new Date(selectedDate);
      d.setHours(h, m, 0, 0);
      const end = new Date(d.getTime() + (selectedService?.duration ?? 60) * 60000);
      const fmt = (dt: Date) => dt.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
      return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(selectedService!.name + " – " + nailDesignerName)}&dates=${fmt(d)}/${fmt(end)}&details=${encodeURIComponent("Agendamento via Glossy 💅")}`;
    })() : null;

    const cancelBlock = cancelUrl && (
      <div style={{ marginTop: 20, padding: "14px 16px", background: "#FBF5F7", borderRadius: 14, border: "1px solid #EDD8DC" }}>
        <p style={{ fontSize: "0.78rem", color: "#7A6870", margin: "0 0 8px", fontWeight: 600 }}>Gerenciar agendamento</p>
        {rescheduleUrl && (
          <a href={rescheduleUrl} style={{ display: "block", fontSize: "0.82rem", color: "#7B9EC9", textDecoration: "underline", marginBottom: 6 }}>
            📅 Reagendar
          </a>
        )}
        <a href={cancelUrl} style={{ display: "block", fontSize: "0.82rem", color: "#C97B8E", textDecoration: "underline" }}>
          ❌ Cancelar este agendamento
        </a>
        {gcalStart && (
          <a href={gcalStart} target="_blank" rel="noopener noreferrer" style={{ display: "block", marginTop: 6, fontSize: "0.82rem", color: "#4285F4", textDecoration: "underline" }}>
            📆 Adicionar ao Google Calendar
          </a>
        )}
        <p style={{ fontSize: "0.72rem", color: "#C0AEB3", margin: "6px 0 0" }}>Guarde este link. Cancelamento com pelo menos 2h de antecedência.</p>
      </div>
    );

    if (paidViaPix) {
      return (
        <div style={{ background: "white", borderRadius: 24, padding: "36px 24px", textAlign: "center", border: "1px solid #F0E0E5", boxShadow: "0 4px 20px rgba(0,0,0,0.06)" }}>
          <div style={{ width: 72, height: 72, background: "linear-gradient(135deg, #FFFBEB, #FEF3C7)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", fontSize: 32 }}>⏳</div>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.6rem", fontWeight: 700, color: "#2D2A2B", marginBottom: 8 }}>Aguardando confirmação</h2>
          <p style={{ color: "#9B8A8F", fontSize: "0.88rem", marginBottom: 6 }}>{selectedService!.name}</p>
          <p style={{ color: "#C97B8E", fontWeight: 700, fontSize: "0.95rem", marginBottom: 20 }}>
            {dateStr} às {selectedTime}
          </p>

          <div style={{ background: "#FFFBEB", borderRadius: 14, padding: "14px 16px", border: "1px solid #FDE68A", marginBottom: 24, textAlign: "left" }}>
            <p style={{ fontSize: "0.82rem", color: "#92400E", lineHeight: 1.6, margin: 0 }}>
              <strong>Próximo passo:</strong> Envie o comprovante do PIX para {nailDesignerName} pelo WhatsApp. Seu horário será confirmado assim que o pagamento for verificado.
            </p>
          </div>

          {waLink ? (
            <>
              <a href={waLink} target="_blank" rel="noopener noreferrer"
                style={{ display: "inline-flex", alignItems: "center", gap: 10, background: "#25D366", color: "white", fontWeight: 700, fontSize: "1rem", padding: "14px 28px", borderRadius: 16, textDecoration: "none", boxShadow: "0 4px 20px rgba(37,211,102,0.35)" }}>
                💬 Enviar comprovante no WhatsApp
              </a>
              <p style={{ fontSize: "0.75rem", color: "#C0AEB3", marginTop: 12 }}>A mensagem já vem preenchida com seus dados. Só anexe o print do pagamento.</p>
            </>
          ) : (
            <p style={{ fontSize: "0.82rem", color: "#9B8A8F", marginTop: 8 }}>Entre em contato com {nailDesignerName} para enviar o comprovante.</p>
          )}
          {cancelBlock}
        </div>
      );
    }

    return (
      <div style={{ background: "white", borderRadius: 24, padding: "48px 24px", textAlign: "center", border: "1px solid #F0E0E5", boxShadow: "0 4px 20px rgba(0,0,0,0.06)" }}>
        <div style={{ width: 72, height: 72, background: "linear-gradient(135deg, #F0FDF4, #DCFCE7)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", fontSize: 32 }}>✅</div>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.7rem", fontWeight: 700, color: "#2D2A2B", marginBottom: 8 }}>Agendamento realizado!</h2>
        <p style={{ color: "#9B8A8F", fontSize: "0.9rem", marginBottom: 6 }}>{selectedService!.name}</p>
        <p style={{ color: "#C97B8E", fontWeight: 700, fontSize: "1rem", marginBottom: 28 }}>
          {dateStr} às {selectedTime}
        </p>
        {waLink ? (
          <>
            <a href={waLink} target="_blank" rel="noopener noreferrer"
              style={{ display: "inline-flex", alignItems: "center", gap: 10, background: "#25D366", color: "white", fontWeight: 700, fontSize: "1rem", padding: "14px 28px", borderRadius: 16, textDecoration: "none", boxShadow: "0 4px 20px rgba(37,211,102,0.35)" }}>
              💬 Confirmar no WhatsApp
            </a>
            <p style={{ fontSize: "0.78rem", color: "#C0AEB3", marginTop: 16 }}>Envie para a nail designer confirmar seu horário.</p>
          </>
        ) : (
          <p style={{ fontSize: "0.82rem", color: "#9B8A8F", marginTop: 16 }}>Aguarde a confirmação de {nailDesignerName}. Você receberá um contato em breve.</p>
        )}
        {cancelBlock}
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Progress */}
      <div>
        <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
          {STEPS.map((s, i) => (
            <div key={s} style={{ flex: 1, height: 5, borderRadius: 100, background: i < step ? "#C97B8E" : i === step ? "linear-gradient(90deg,#C97B8E,#E8A0B0)" : "#F3E5E8", transition: "background 0.4s" }} />
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          {STEPS.map((s, i) => (
            <span key={s} style={{ fontSize: "0.68rem", fontWeight: i === step ? 700 : 400, color: i <= step ? "#C97B8E" : "#C0AEB3", flex: 1, textAlign: "center" }}>{s}</span>
          ))}
        </div>
      </div>

      {/* ── STEP 0: Serviços ── */}
      {step === 0 && (
        <div>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.6rem", fontWeight: 700, color: "#2D2A2B", marginBottom: 6 }}>Escolha o serviço</h2>
          <p style={{ color: "#9B8A8F", fontSize: "0.85rem", marginBottom: 20 }}>{services.length} serviço{services.length !== 1 ? "s" : ""} disponível{services.length !== 1 ? "is" : ""}</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {services.map((s) => {
              const emoji = serviceEmoji(s.name);
              const isSelected = selectedService?.id === s.id;
              return (
                <button key={s.id} onClick={() => { setSelectedService(s); setStep(1); }}
                  style={{ background: isSelected ? "linear-gradient(135deg, #FEF0F3, #F9E8EC)" : "white", borderRadius: 20, padding: "18px 20px", textAlign: "left", cursor: "pointer", border: isSelected ? "2px solid #C97B8E" : "2px solid #F0E0E5", width: "100%", fontFamily: "inherit", boxShadow: isSelected ? "0 4px 20px rgba(201,123,142,0.2)" : "0 2px 10px rgba(0,0,0,0.04)", transition: "all 0.2s" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    <div style={{ width: 54, height: 54, borderRadius: 16, background: "linear-gradient(135deg, #FEF0F3, #F9E8EC)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0, border: "1px solid #EDD8DC", overflow: "hidden" }}>
                      {s.imageUrl ? <img src={s.imageUrl} alt={s.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} /> : emoji}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "1rem", marginBottom: 3 }}>{s.name}</div>
                      {s.description && <div style={{ fontSize: "0.78rem", color: "#9B8A8F", lineHeight: 1.4 }}>{s.description}</div>}
                      <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
                        <span style={{ fontSize: "0.73rem", color: "#C0AEB3", display: "flex", alignItems: "center", gap: 3 }}>⏱ {s.duration} min</span>
                      </div>
                    </div>
                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                      <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, color: "#C97B8E", fontSize: "1.2rem" }}>{formatCurrency(s.price)}</div>
                      <div style={{ marginTop: 8, background: isSelected ? "#C97B8E" : "linear-gradient(135deg, #C97B8E, #A85E72)", color: "white", fontSize: "0.72rem", fontWeight: 700, padding: "4px 12px", borderRadius: 100, display: "inline-block" }}>
                        Agendar →
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ── STEP 1: Data ── */}
      {step === 1 && (
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
            <button onClick={() => setStep(0)} style={{ background: "white", border: "2px solid #EDD8DC", borderRadius: 12, width: 40, height: 40, cursor: "pointer", fontSize: "1.1rem", color: "#9B8A8F", display: "flex", alignItems: "center", justifyContent: "center" }}>‹</button>
            <div>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700, color: "#2D2A2B", lineHeight: 1 }}>Escolha a data</h2>
              <p style={{ fontSize: "0.8rem", color: "#9B8A8F", marginTop: 3 }}>{selectedService?.name}</p>
            </div>
          </div>
          {/* Próxima data disponível */}
          {(loadingNext || nextAvailableDate) && (
            <div style={{ marginBottom: 16 }}>
              {loadingNext ? (
                <div style={{ background: "#FBF5F7", borderRadius: 14, padding: "12px 16px", border: "1px solid #EDD8DC", display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: "1rem" }}>🔍</span>
                  <span style={{ fontSize: "0.82rem", color: "#9B8A8F" }}>Buscando próxima data disponível...</span>
                </div>
              ) : nextAvailableDate ? (() => {
                const [y, mo, d] = nextAvailableDate.split("-").map(Number);
                const nextDate = new Date(y, mo - 1, d);
                const isToday = nextDate.toDateString() === today.toDateString();
                const isTomorrow = (() => { const t2 = new Date(today); t2.setDate(t2.getDate() + 1); return nextDate.toDateString() === t2.toDateString(); })();
                const label = isToday ? "Hoje" : isTomorrow ? "Amanhã" : nextDate.toLocaleDateString("pt-BR", { weekday: "short", day: "numeric", month: "short" });
                return (
                  <button
                    onClick={() => {
                      setSelectedDate(nextDate);
                      setSelectedTime(null);
                      setCalYear(nextDate.getFullYear());
                      setCalMonth(nextDate.getMonth());
                      setStep(2);
                    }}
                    style={{ width: "100%", background: "linear-gradient(135deg, #FEF0F3, #F9E8EC)", borderRadius: 14, padding: "14px 16px", border: "2px solid #C97B8E", cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", justifyContent: "space-between", textAlign: "left" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontSize: "1.3rem" }}>⚡</span>
                      <div>
                        <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#C97B8E", textTransform: "uppercase", letterSpacing: "0.5px" }}>Próxima disponível</div>
                        <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "#2D2A2B", textTransform: "capitalize" }}>{label}</div>
                      </div>
                    </div>
                    <div style={{ background: "linear-gradient(135deg, #C97B8E, #A85E72)", color: "white", fontSize: "0.78rem", fontWeight: 700, padding: "6px 14px", borderRadius: 100 }}>
                      Ir →
                    </div>
                  </button>
                );
              })() : null}
            </div>
          )}
          <div style={{ background: "white", borderRadius: 24, padding: "24px 20px", border: "1px solid #F0E0E5", boxShadow: "0 4px 20px rgba(0,0,0,0.06)" }}>
            {/* Month navigation */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <button onClick={() => { if (calMonth === 0) { setCalMonth(11); setCalYear(y => y - 1); } else setCalMonth(m => m - 1); }}
                style={{ background: "none", border: "2px solid #EDD8DC", borderRadius: 12, width: 40, height: 40, cursor: "pointer", fontSize: "1.2rem", color: "#9B8A8F" }}>‹</button>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "1.05rem" }}>{MONTHS_PT[calMonth]}</div>
                <div style={{ fontSize: "0.8rem", color: "#9B8A8F" }}>{calYear}</div>
              </div>
              <button onClick={() => { if (calMonth === 11) { setCalMonth(0); setCalYear(y => y + 1); } else setCalMonth(m => m + 1); }}
                style={{ background: "none", border: "2px solid #EDD8DC", borderRadius: 12, width: 40, height: 40, cursor: "pointer", fontSize: "1.2rem", color: "#9B8A8F" }}>›</button>
            </div>
            {/* Weekday headers */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4, marginBottom: 8 }}>
              {WEEKDAYS.map((d) => <div key={d} style={{ textAlign: "center", fontSize: "0.72rem", fontWeight: 700, color: "#C0AEB3", padding: "4px 0" }}>{d}</div>)}
            </div>
            {/* Days */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
              {Array(firstDayOfWeek).fill(null).map((_, i) => <div key={`e${i}`} />)}
              {days.map((day) => {
                const isPast = day < today;
                const isWorkday = workingDays.includes(day.getDay());
                const isSelected = selectedDate?.toDateString() === day.toDateString();
                const isToday = day.toDateString() === today.toDateString();
                const dateStr = day.toISOString().split("T")[0];
                const isBlocked = blockedDates.includes(dateStr);
                const disabled = isPast || !isWorkday || isBlocked;
                return (
                  <button key={day.toISOString()} disabled={disabled} onClick={() => { setSelectedDate(day); setSelectedTime(null); setStep(2); }}
                    style={{ aspectRatio: "1", borderRadius: 12, border: isToday && !isSelected ? "2px solid #EDD8DC" : "none", fontSize: "0.9rem", fontWeight: isSelected || isToday ? 700 : 500, cursor: disabled ? "not-allowed" : "pointer", fontFamily: "inherit", background: isSelected ? "linear-gradient(135deg, #C97B8E, #A85E72)" : "transparent", color: isSelected ? "white" : disabled ? "#EDD8DC" : isWorkday ? "#2D2A2B" : "#C0AEB3", boxShadow: isSelected ? "0 4px 12px rgba(201,123,142,0.4)" : "none", transition: "all 0.15s" }}>
                    {day.getDate()}
                  </button>
                );
              })}
            </div>
            <div style={{ marginTop: 16, display: "flex", gap: 16, justifyContent: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.72rem", color: "#9B8A8F" }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#C97B8E" }} /> Disponível
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.72rem", color: "#9B8A8F" }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#EDD8DC" }} /> Indisponível
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── STEP 2: Horário ── */}
      {step === 2 && (
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <button onClick={() => setStep(1)} style={{ background: "white", border: "2px solid #EDD8DC", borderRadius: 12, width: 40, height: 40, cursor: "pointer", fontSize: "1.1rem", color: "#9B8A8F", display: "flex", alignItems: "center", justifyContent: "center" }}>‹</button>
            <div>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700, color: "#2D2A2B", lineHeight: 1 }}>Escolha o horário</h2>
              <p style={{ fontSize: "0.8rem", color: "#9B8A8F", marginTop: 3, textTransform: "capitalize" }}>
                {selectedDate!.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}
              </p>
            </div>
          </div>
          <div style={{ background: "white", borderRadius: 24, padding: "24px 20px", border: "1px solid #F0E0E5", boxShadow: "0 4px 20px rgba(0,0,0,0.06)", marginTop: 16 }}>
            {loadingTimes ? (
              <div style={{ textAlign: "center", padding: "32px 0", color: "#9B8A8F" }}>
                <div style={{ fontSize: 32, marginBottom: 12, animation: "spin 1s linear infinite" }}>⏳</div>
                <p>Carregando horários...</p>
              </div>
            ) : availableTimes.length === 0 ? (
              <div style={{ textAlign: "center", padding: "24px 0" }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>😔</div>
                <p style={{ color: "#9B8A8F", fontWeight: 600, marginBottom: 4 }}>Nenhum horário disponível</p>
                <p style={{ color: "#C0AEB3", fontSize: "0.85rem", marginBottom: 16 }}>Escolha outro dia</p>
                <button onClick={() => setStep(1)} style={{ background: "linear-gradient(135deg, #C97B8E, #A85E72)", color: "white", fontWeight: 700, fontSize: "0.875rem", padding: "10px 20px", borderRadius: 12, border: "none", cursor: "pointer", fontFamily: "inherit" }}>← Voltar ao calendário</button>
                <div style={{ marginTop: 24, background: "white", borderRadius: 20, padding: "20px", border: "1px solid #EDD8DC", textAlign: "left" }}>
                  <div style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.9rem", marginBottom: 6 }}>⏳ Entrar na lista de espera</div>
                  <p style={{ fontSize: "0.78rem", color: "#9B8A8F", marginBottom: 14 }}>Avisaremos quando um horário for liberado.</p>
                  {waitlistDone ? (
                    <div style={{ background: "#F0FDF4", border: "1px solid #BBF7D0", borderRadius: 12, padding: "12px 16px", color: "#15803D", fontSize: "0.85rem", fontWeight: 600, textAlign: "center" }}>✅ Você entrou na lista de espera!</div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      <input value={waitlistForm.name} onChange={e => setWaitlistForm(f => ({ ...f, name: e.target.value }))} placeholder="Seu nome *" style={{ background: "#FBF5F7", border: "1.5px solid #EDD8DC", borderRadius: 10, padding: "10px 13px", fontSize: "0.85rem", fontFamily: "inherit", color: "#2D2A2B", outline: "none" }} />
                      <input value={waitlistForm.phone} onChange={e => setWaitlistForm(f => ({ ...f, phone: e.target.value }))} placeholder="WhatsApp *" style={{ background: "#FBF5F7", border: "1.5px solid #EDD8DC", borderRadius: 10, padding: "10px 13px", fontSize: "0.85rem", fontFamily: "inherit", color: "#2D2A2B", outline: "none" }} />
                      <button disabled={!waitlistForm.name || !waitlistForm.phone || waitlistLoading} onClick={async () => {
                        if (!waitlistForm.name || !waitlistForm.phone) return;
                        setWaitlistLoading(true);
                        await fetch("/api/waitlist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userId, serviceId: selectedService?.id, clientName: waitlistForm.name, clientPhone: waitlistForm.phone }) });
                        setWaitlistDone(true); setWaitlistLoading(false);
                      }} style={{ background: "linear-gradient(135deg, #C97B8E, #A85E72)", color: "white", fontWeight: 700, fontSize: "0.875rem", padding: "11px", borderRadius: 12, border: "none", cursor: "pointer", fontFamily: "inherit", opacity: !waitlistForm.name || !waitlistForm.phone ? 0.5 : 1 }}>
                        {waitlistLoading ? "Enviando..." : "⏳ Entrar na lista de espera"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <>
                <p style={{ fontSize: "0.82rem", color: "#9B8A8F", marginBottom: 16, fontWeight: 600 }}>{availableTimes.length} horário{availableTimes.length !== 1 ? "s" : ""} disponível{availableTimes.length !== 1 ? "is" : ""}</p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
                  {availableTimes.map((time) => {
                    const isSelected = selectedTime === time;
                    return (
                      <button key={time} onClick={() => { setSelectedTime(time); setStep(3); }}
                        style={{ padding: "14px 8px", borderRadius: 14, fontWeight: 700, fontSize: "1rem", cursor: "pointer", fontFamily: "inherit", border: "none", background: isSelected ? "linear-gradient(135deg, #C97B8E, #A85E72)" : "#FBF5F7", color: isSelected ? "white" : "#2D2A2B", boxShadow: isSelected ? "0 4px 14px rgba(201,123,142,0.4)" : "none", transition: "all 0.15s" }}>
                        {time}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ── STEP 3: Dados ── */}
      {step === 3 && (
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
            <button onClick={() => setStep(2)} style={{ background: "white", border: "2px solid #EDD8DC", borderRadius: 12, width: 40, height: 40, cursor: "pointer", fontSize: "1.1rem", color: "#9B8A8F", display: "flex", alignItems: "center", justifyContent: "center" }}>‹</button>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700, color: "#2D2A2B" }}>Seus dados</h2>
          </div>
          {/* Mini summary */}
          <div style={{ background: "linear-gradient(135deg, #FEF0F3, #F9E8EC)", borderRadius: 16, padding: "14px 16px", border: "1px solid #EDD8DC", marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.9rem" }}>{selectedService!.name}</div>
              <div style={{ fontSize: "0.78rem", color: "#9B8A8F", marginTop: 2, textTransform: "capitalize" }}>
                {selectedDate!.toLocaleDateString("pt-BR", { weekday: "short", day: "numeric", month: "short" })} às {selectedTime}
              </div>
            </div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, color: "#C97B8E", fontSize: "1.1rem" }}>{formatCurrency(selectedService!.price)}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={lbl}>Nome completo *</label>
              <input value={clientInfo.name} onChange={(e) => setClientInfo({ ...clientInfo, name: e.target.value })} style={inp("name")} {...fp("name")} placeholder="Seu nome completo" />
            </div>
            <div>
              <label style={lbl}>WhatsApp *</label>
              <input value={clientInfo.phone} onChange={(e) => setClientInfo({ ...clientInfo, phone: e.target.value })} style={inp("phone")} {...fp("phone")} placeholder="(11) 99999-9999" type="tel" />
            </div>
            <div>
              <label style={lbl}>Observações (opcional)</label>
              <textarea value={clientInfo.notes} onChange={(e) => setClientInfo({ ...clientInfo, notes: e.target.value })} style={{ ...inp("notes"), resize: "none", height: 90 }} {...fp("notes")} placeholder="Ex: preferências, alergias, histórico..." />
            </div>
            <button onClick={() => { if (clientInfo.name && clientInfo.phone) setStep(4); }} disabled={!clientInfo.name || !clientInfo.phone}
              style={{ padding: "15px", borderRadius: 16, border: "none", background: clientInfo.name && clientInfo.phone ? "linear-gradient(135deg, #C97B8E, #A85E72)" : "#EDD8DC", color: "white", fontWeight: 700, fontSize: "1rem", cursor: clientInfo.name && clientInfo.phone ? "pointer" : "not-allowed", fontFamily: "inherit", boxShadow: clientInfo.name && clientInfo.phone ? "0 4px 20px rgba(201,123,142,0.35)" : "none", transition: "all 0.2s" }}>
              Continuar →
            </button>
          </div>
        </div>
      )}

      {/* ── STEP 4: Confirmação ── */}
      {step === 4 && (
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
            <button onClick={() => setStep(3)} style={{ background: "white", border: "2px solid #EDD8DC", borderRadius: 12, width: 40, height: 40, cursor: "pointer", fontSize: "1.1rem", color: "#9B8A8F", display: "flex", alignItems: "center", justifyContent: "center" }}>‹</button>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700, color: "#2D2A2B" }}>Confirmar agendamento</h2>
          </div>
          <div style={{ background: "white", borderRadius: 24, overflow: "hidden", border: "1px solid #F0E0E5", boxShadow: "0 4px 20px rgba(0,0,0,0.06)", marginBottom: 20 }}>
            {/* Header do card */}
            <div style={{ background: "linear-gradient(135deg, #C97B8E, #A85E72)", padding: "20px", textAlign: "center" }}>
              <div style={{ fontSize: 36, marginBottom: 6 }}>{serviceEmoji(selectedService!.name)}</div>
              <div style={{ color: "white", fontFamily: "'Playfair Display', serif", fontSize: "1.2rem", fontWeight: 700 }}>{selectedService!.name}</div>
              <div style={{ color: "rgba(255,255,255,0.8)", fontSize: "0.85rem", marginTop: 4 }}>{selectedService!.duration} minutos</div>
            </div>
            {/* Details */}
            <div style={{ padding: "20px" }}>
              {[
                { icon: "📅", label: "Data", value: selectedDate!.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }) },
                { icon: "⏰", label: "Horário", value: selectedTime! },
                { icon: "💰", label: "Valor", value: formatCurrency(selectedService!.price) },
                { icon: "👤", label: "Nome", value: clientInfo.name },
                { icon: "📱", label: "WhatsApp", value: formatPhone(clientInfo.phone) },
              ].map(({ icon, label, value }, i, arr) => (
                <div key={label} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: i < arr.length - 1 ? "1px solid #F3E5E8" : "none" }}>
                  <span style={{ fontSize: "1.1rem", width: 24, textAlign: "center" }}>{icon}</span>
                  <span style={{ fontSize: "0.82rem", color: "#9B8A8F", width: 70, flexShrink: 0 }}>{label}</span>
                  <span style={{ fontSize: "0.9rem", fontWeight: 600, color: "#2D2A2B", flex: 1, textTransform: label === "Data" ? "capitalize" : "none" }}>{value}</span>
                </div>
              ))}
            </div>
          </div>
          {cancellationPolicy && (
            <div style={{ background: "#FFFBEB", border: "1px solid #FDE68A", borderRadius: 14, padding: "12px 16px", marginBottom: 16, display: "flex", gap: 10 }}>
              <span style={{ fontSize: 18, flexShrink: 0 }}>⚠️</span>
              <div>
                <div style={{ fontWeight: 700, color: "#B45309", fontSize: "0.8rem", marginBottom: 3 }}>Política de cancelamento</div>
                <div style={{ fontSize: "0.78rem", color: "#92400E", lineHeight: 1.5 }}>{cancellationPolicy}</div>
              </div>
            </div>
          )}
          <button onClick={effectivePixKey ? () => setStep(5) : () => handleBook()} disabled={submitting}
            style={{ width: "100%", padding: "16px", borderRadius: 16, border: "none", background: submitting ? "#EDD8DC" : "linear-gradient(135deg, #C97B8E, #A85E72)", color: "white", fontWeight: 700, fontSize: "1.05rem", cursor: submitting ? "not-allowed" : "pointer", fontFamily: "inherit", boxShadow: submitting ? "none" : "0 4px 20px rgba(201,123,142,0.4)", transition: "all 0.2s" }}>
            {effectivePixKey ? "Pagar adiantamento 💳" : (submitting ? "⏳ Agendando..." : "✓ Confirmar agendamento")}
          </button>
          <p style={{ textAlign: "center", fontSize: "0.75rem", color: "#C0AEB3", marginTop: 10 }}>
            {effectivePixKey ? "É necessário pagar um adiantamento via PIX para confirmar." : "Após confirmar, você poderá avisar a nail designer pelo WhatsApp."}
          </p>
        </div>
      )}

      {/* ── STEP 5: Adiantamento PIX ── */}
      {step === 5 && (
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
            <button onClick={() => setStep(4)} style={{ background: "white", border: "2px solid #EDD8DC", borderRadius: 12, width: 40, height: 40, cursor: "pointer", fontSize: "1.1rem", color: "#9B8A8F", display: "flex", alignItems: "center", justifyContent: "center" }}>‹</button>
            <div>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700, color: "#2D2A2B", lineHeight: 1 }}>Adiantamento</h2>
              <p style={{ fontSize: "0.78rem", color: "#9B8A8F", marginTop: 3 }}>Sinal para garantir seu horário</p>
            </div>
          </div>

          {/* Valor card */}
          <div style={{ background: "linear-gradient(135deg, #C97B8E, #A85E72)", borderRadius: 20, padding: "24px", textAlign: "center", marginBottom: 16, color: "white" }}>
            <div style={{ fontSize: "0.85rem", opacity: 0.85, marginBottom: 4 }}>Sinal — 30% do serviço</div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "2.2rem", fontWeight: 700 }}>{formatCurrency(Math.round(selectedService!.price * 0.3 * 100) / 100)}</div>
            <div style={{ fontSize: "0.78rem", opacity: 0.75, marginTop: 4 }}>{selectedService!.name} · total {formatCurrency(selectedService!.price)}</div>
          </div>

          {/* Aviso de adiantamento */}
          <div style={{ background: "#FFFBEB", borderRadius: 14, padding: "12px 16px", border: "1px solid #FDE68A", marginBottom: 16, display: "flex", gap: 10, alignItems: "flex-start" }}>
            <span style={{ fontSize: "1rem", flexShrink: 0 }}>💡</span>
            <p style={{ fontSize: "0.78rem", color: "#92400E", lineHeight: 1.5, margin: 0 }}>
              Este valor é um <strong>sinal de 30%</strong> para garantir seu horário. O restante ({formatCurrency(Math.round(selectedService!.price * 0.7 * 100) / 100)}) é pago no dia do atendimento.
            </p>
          </div>

          {effectivePixKey ? (
            <>
              {/* QR Code PIX */}
              <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}>
                <PixQrCode pixKey={effectivePixKey} merchantName={nailDesignerName} amount={Math.round(selectedService!.price * 0.3 * 100) / 100} />
              </div>

              <div style={{ background: "white", borderRadius: 20, padding: "20px", border: "1px solid #F0E0E5", marginBottom: 16 }}>
                <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "#7A6870", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 10 }}>Chave PIX</div>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <div style={{ flex: 1, background: "#FBF5F7", borderRadius: 12, padding: "12px 14px", fontSize: "0.9rem", color: "#2D2A2B", fontWeight: 600, border: "1px solid #EDD8DC", wordBreak: "break-all" }}>
                    {effectivePixKey}
                  </div>
                  <PixCopyButton pixKey={effectivePixKey} />
                </div>
                <p style={{ fontSize: "0.75rem", color: "#9B8A8F", marginTop: 10, lineHeight: 1.6 }}>
                  1. Escaneie o QR Code acima ou copie a chave PIX<br />
                  2. Use o valor exato de {formatCurrency(Math.round(selectedService!.price * 0.3 * 100) / 100)}<br />
                  3. Após pagar, clique no botão abaixo para confirmar
                </p>
              </div>

              <button onClick={() => handleBook(true)} disabled={submitting}
                style={{ width: "100%", padding: "16px", borderRadius: 16, border: "none", background: submitting ? "#EDD8DC" : "linear-gradient(135deg, #25D366, #128C7E)", color: "white", fontWeight: 700, fontSize: "1.05rem", cursor: submitting ? "not-allowed" : "pointer", fontFamily: "inherit", boxShadow: submitting ? "none" : "0 4px 20px rgba(37,211,102,0.4)", transition: "all 0.2s", marginBottom: 10 }}>
                {submitting ? "⏳ Confirmando..." : "✅ Já paguei o adiantamento"}
              </button>
              <p style={{ textAlign: "center", fontSize: "0.75rem", color: "#C0AEB3" }}>
                Seu horário será confirmado assim que a profissional verificar o pagamento.
              </p>
            </>
          ) : (
            <>
              <p style={{ color: "#9B8A8F", fontSize: "0.9rem", textAlign: "center", marginBottom: 20 }}>
                O pagamento será combinado diretamente com a profissional.
              </p>
              <button onClick={() => handleBook()} disabled={submitting}
                style={{ width: "100%", padding: "16px", borderRadius: 16, border: "none", background: submitting ? "#EDD8DC" : "linear-gradient(135deg, #C97B8E, #A85E72)", color: "white", fontWeight: 700, fontSize: "1.05rem", cursor: submitting ? "not-allowed" : "pointer", fontFamily: "inherit", boxShadow: submitting ? "none" : "0 4px 20px rgba(201,123,142,0.4)", transition: "all 0.2s" }}>
                {submitting ? "⏳ Agendando..." : "✓ Confirmar agendamento"}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
