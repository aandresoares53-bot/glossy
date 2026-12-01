"use client";

import { useState } from "react";

type MonthData = { label: string; appointments: { date: Date | string; price: number; status: string; service: { name: string }; clientName: string }[] };
type TopService = { name: string; count: number; revenue: number };
type Apt = { date: Date | string; price: number; status: string; service: { name: string }; clientName: string };

function fmt(n: number) { return `R$ ${n.toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".")}` }

export default function RelatoriosClient({ months, topServices, allAppointments }: {
  months: MonthData[];
  topServices: TopService[];
  allAppointments: Apt[];
}) {
  const [downloading, setDownloading] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(months.length - 1);

  const monthRevenues = months.map(m => m.appointments.reduce((s, a) => s + a.price, 0));
  const maxRev = Math.max(...monthRevenues, 1);
  const currentMonth = months[selectedMonth];
  const currentRevenue = monthRevenues[selectedMonth];
  const currentCount = currentMonth.appointments.length;
  const currentAvg = currentCount > 0 ? currentRevenue / currentCount : 0;
  const totalAllTime = allAppointments.reduce((s, a) => s + a.price, 0);

  const maxTopRev = Math.max(...topServices.map(s => s.revenue), 1);

  async function downloadPDF() {
    setDownloading(true);
    // Dynamic import to avoid SSR
    const jsPDF = (await import("jspdf")).default;
    const autoTable = (await import("jspdf-autotable")).default;

    const doc = new jsPDF();
    const rose = [201, 123, 142] as [number, number, number];
    const dark = [45, 42, 43] as [number, number, number];

    // Header
    doc.setFillColor(...rose);
    doc.rect(0, 0, 210, 32, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");
    doc.text("Glossy", 14, 14);
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text(`Relatório de ${currentMonth.label.toUpperCase()}`, 14, 24);
    doc.setFontSize(9);
    doc.text(`Gerado em ${new Date().toLocaleDateString("pt-BR")}`, 160, 24);

    // KPIs
    doc.setTextColor(...dark);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");

    const kpis = [
      { label: "Faturamento", value: fmt(currentRevenue) },
      { label: "Atendimentos", value: String(currentCount) },
      { label: "Ticket médio", value: fmt(currentAvg) },
      { label: "Total geral", value: fmt(totalAllTime) },
    ];
    kpis.forEach((k, i) => {
      const x = 14 + i * 46;
      doc.setFillColor(253, 248, 246);
      doc.roundedRect(x, 38, 42, 22, 3, 3, "F");
      doc.setFontSize(7);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(155, 138, 143);
      doc.text(k.label.toUpperCase(), x + 4, 44);
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...dark);
      doc.text(k.value, x + 4, 53);
    });

    // Appointments table
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...rose);
    doc.text(`Agendamentos — ${currentMonth.label}`, 14, 72);

    if (currentMonth.appointments.length === 0) {
      doc.setFontSize(10);
      doc.setTextColor(155, 138, 143);
      doc.setFont("helvetica", "normal");
      doc.text("Nenhum agendamento neste período.", 14, 82);
    } else {
      autoTable(doc, {
        startY: 76,
        head: [["Data", "Cliente", "Serviço", "Valor", "Status"]],
        body: currentMonth.appointments.map(a => [
          new Date(a.date).toLocaleDateString("pt-BR"),
          a.clientName,
          a.service.name,
          fmt(a.price),
          a.status === "COMPLETED" ? "Concluído" : a.status === "CONFIRMED" ? "Confirmado" : "Pendente",
        ]),
        headStyles: { fillColor: rose, textColor: 255, fontStyle: "bold", fontSize: 9 },
        bodyStyles: { fontSize: 8, textColor: dark },
        alternateRowStyles: { fillColor: [253, 248, 246] },
        columnStyles: { 3: { halign: "right" } },
        margin: { left: 14, right: 14 },
      });
    }

    // Top services section
    const afterTable = (doc as any).lastAutoTable?.finalY || 120;
    if (topServices.length > 0 && afterTable < 220) {
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...rose);
      doc.text("Top serviços (todos os tempos)", 14, afterTable + 14);
      autoTable(doc, {
        startY: afterTable + 18,
        head: [["Serviço", "Atendimentos", "Faturamento"]],
        body: topServices.map(s => [s.name, String(s.count), fmt(s.revenue)]),
        headStyles: { fillColor: rose, textColor: 255, fontStyle: "bold", fontSize: 9 },
        bodyStyles: { fontSize: 8, textColor: dark },
        alternateRowStyles: { fillColor: [253, 248, 246] },
        columnStyles: { 1: { halign: "center" }, 2: { halign: "right" } },
        margin: { left: 14, right: 14 },
      });
    }

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(192, 174, 179);
    doc.setFont("helvetica", "normal");
    doc.text("Glossy · Sistema para Nail Designers", 14, 290);

    doc.save(`relatorio-${currentMonth.label.replace("/", "-")}.pdf`);
    setDownloading(false);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.6rem,4vw,2.2rem)", fontWeight: 700, color: "#2D2A2B", lineHeight: 1.2, marginBottom: 6 }}>
            Relatórios
          </h1>
          <p style={{ color: "#9B8A8F", fontSize: "0.9rem" }}>Análise financeira do seu estúdio</p>
        </div>
        <button onClick={downloadPDF} disabled={downloading} style={{ background: "linear-gradient(135deg, #C97B8E, #A85E72)", color: "white", fontWeight: 700, fontSize: "0.85rem", padding: "10px 18px", borderRadius: 14, border: "none", cursor: "pointer", fontFamily: "inherit", boxShadow: "0 4px 14px rgba(201,123,142,0.3)", display: "flex", alignItems: "center", gap: 8 }}>
          {downloading ? "⏳ Gerando..." : "📄 Baixar PDF"}
        </button>
      </div>

      {/* Month selector */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {months.map((m, i) => (
          <button key={i} onClick={() => setSelectedMonth(i)} style={{ padding: "7px 14px", borderRadius: 10, border: "none", fontWeight: selectedMonth === i ? 700 : 500, fontSize: "0.8rem", cursor: "pointer", fontFamily: "inherit", background: selectedMonth === i ? "linear-gradient(135deg, #C97B8E, #A85E72)" : "white", color: selectedMonth === i ? "white" : "#9B8A8F", boxShadow: selectedMonth === i ? "0 4px 14px rgba(201,123,142,0.3)" : "0 1px 4px rgba(0,0,0,0.06)", border: selectedMonth === i ? "none" : "1px solid #EDD8DC" }}>
            {m.label}
          </button>
        ))}
      </div>

      {/* KPI cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }} className="rel-kpi">
        {[
          { emoji: "💰", label: "Faturamento", value: fmt(currentRevenue), sub: currentMonth.label, accent: "#C97B8E" },
          { emoji: "📅", label: "Atendimentos", value: String(currentCount), sub: "no período", accent: "#7B9EC9" },
          { emoji: "📊", label: "Ticket médio", value: fmt(currentAvg), sub: "por atendimento", accent: "#9EC97B" },
        ].map(s => (
          <div key={s.label} style={{ background: "white", borderRadius: 20, padding: "18px", border: "1px solid #F0E0E5", boxShadow: "0 2px 12px rgba(0,0,0,0.04)", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: -14, right: -14, width: 60, height: 60, borderRadius: "50%", background: s.accent + "14" }} />
            <div style={{ fontSize: 22, marginBottom: 8 }}>{s.emoji}</div>
            <div style={{ fontSize: "0.68rem", fontWeight: 700, color: "#9B8A8F", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 2 }}>{s.label}</div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700, color: "#2D2A2B", lineHeight: 1 }}>{s.value}</div>
            <div style={{ fontSize: "0.72rem", color: "#9B8A8F", marginTop: 3 }}>{s.sub}</div>
          </div>
        ))}
        <style>{`@media(max-width:600px){ .rel-kpi{ grid-template-columns: 1fr 1fr !important; } }`}</style>
      </div>

      {/* Revenue bar chart */}
      <div style={{ background: "white", borderRadius: 20, padding: "22px", border: "1px solid #F0E0E5", boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
        <h2 style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.95rem", marginBottom: 20 }}>📈 Faturamento — últimos 6 meses</h2>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 140 }}>
          {months.map((m, i) => {
            const h = maxRev > 0 ? (monthRevenues[i] / maxRev) * 120 : 4;
            const isSelected = i === selectedMonth;
            return (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, cursor: "pointer" }} onClick={() => setSelectedMonth(i)}>
                <div style={{ fontSize: "0.68rem", fontWeight: 700, color: isSelected ? "#C97B8E" : "#C0AEB3" }}>
                  {monthRevenues[i] > 0 ? `R$${(monthRevenues[i]/1000).toFixed(1)}k` : ""}
                </div>
                <div style={{ width: "100%", background: isSelected ? "linear-gradient(180deg, #C97B8E, #A85E72)" : "#F3E5E8", borderRadius: "6px 6px 0 0", height: `${Math.max(h, 4)}px`, transition: "all 0.3s" }} />
                <div style={{ fontSize: "0.68rem", color: isSelected ? "#C97B8E" : "#9B8A8F", fontWeight: isSelected ? 700 : 400 }}>{m.label}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }} className="rel-bottom">
        {/* Top services */}
        <div style={{ background: "white", borderRadius: 20, padding: "22px", border: "1px solid #F0E0E5", boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
          <h2 style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.95rem", marginBottom: 16 }}>⭐ Top serviços</h2>
          {topServices.length === 0 ? (
            <p style={{ color: "#9B8A8F", fontSize: "0.85rem", textAlign: "center", padding: "20px 0" }}>Nenhum dado ainda.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {topServices.map((s, i) => (
                <div key={i}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                    <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "#2D2A2B" }}>{s.name}</span>
                    <span style={{ fontSize: "0.78rem", color: "#C97B8E", fontWeight: 700 }}>{fmt(s.revenue)}</span>
                  </div>
                  <div style={{ height: 6, background: "#F3E5E8", borderRadius: 100, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${(s.revenue / maxTopRev) * 100}%`, background: "linear-gradient(90deg, #C97B8E, #A85E72)", borderRadius: 100 }} />
                  </div>
                  <div style={{ fontSize: "0.68rem", color: "#9B8A8F", marginTop: 3 }}>{s.count} atendimento{s.count !== 1 ? "s" : ""}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent appointments */}
        <div style={{ background: "white", borderRadius: 20, padding: "22px", border: "1px solid #F0E0E5", boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
          <h2 style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.95rem", marginBottom: 16 }}>📋 Mês selecionado</h2>
          {currentMonth.appointments.length === 0 ? (
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>🌸</div>
              <p style={{ color: "#9B8A8F", fontSize: "0.85rem" }}>Nenhum atendimento em {currentMonth.label}.</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 240, overflowY: "auto" }}>
              {currentMonth.appointments.map((a, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", background: "#FBF5F7", borderRadius: 10 }}>
                  <div>
                    <div style={{ fontSize: "0.82rem", fontWeight: 600, color: "#2D2A2B" }}>{a.clientName}</div>
                    <div style={{ fontSize: "0.72rem", color: "#9B8A8F" }}>{a.service.name} · {new Date(a.date).toLocaleDateString("pt-BR")}</div>
                  </div>
                  <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "#C97B8E" }}>{fmt(a.price)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
        <style>{`@media(max-width:650px){ .rel-bottom{ grid-template-columns: 1fr !important; } }`}</style>
      </div>
    </div>
  );
}
