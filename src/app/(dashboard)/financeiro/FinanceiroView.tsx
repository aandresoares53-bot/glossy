"use client";

import { useState, useMemo } from "react";
import { formatCurrency } from "@/lib/utils";

type Apt = {
  id: string;
  clientName: string;
  clientPhone: string;
  date: string | Date;
  startTime: string;
  status: string;
  price: number;
  service: { name: string };
};

type Period = "mes" | "mes_passado" | "trim" | "ano" | "tudo";

const PERIOD_LABELS: Record<Period, string> = {
  mes: "Este mês",
  mes_passado: "Mês passado",
  trim: "Últimos 3 meses",
  ano: "Este ano",
  tudo: "Tudo",
};

function getRange(period: Period): { start: Date; end: Date } {
  const now = new Date();
  const y = now.getFullYear(), m = now.getMonth();
  if (period === "mes") {
    return { start: new Date(y, m, 1), end: new Date(y, m + 1, 0, 23, 59, 59) };
  }
  if (period === "mes_passado") {
    return { start: new Date(y, m - 1, 1), end: new Date(y, m, 0, 23, 59, 59) };
  }
  if (period === "trim") {
    return { start: new Date(y, m - 2, 1), end: new Date(y, m + 1, 0, 23, 59, 59) };
  }
  if (period === "ano") {
    return { start: new Date(y, 0, 1), end: new Date(y, 11, 31, 23, 59, 59) };
  }
  return { start: new Date(2000, 0, 1), end: new Date(2099, 11, 31) };
}

const MONTHS_PT = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];

export default function FinanceiroView({ appointments }: { appointments: Apt[] }) {
  const [period, setPeriod] = useState<Period>("mes");
  const [tab, setTab] = useState<"receitas" | "pendentes" | "servicos">("receitas");

  const { start, end } = getRange(period);

  const inPeriod = useMemo(() =>
    appointments.filter(a => { const d = new Date(a.date); return d >= start && d <= end; }),
    [appointments, start, end]
  );

  const completed = useMemo(() => inPeriod.filter(a => a.status === "COMPLETED"), [inPeriod]);
  const pending   = useMemo(() => inPeriod.filter(a => a.status === "PENDING" || a.status === "CONFIRMED"), [inPeriod]);

  const totalReceita   = completed.reduce((s, a) => s + a.price, 0);
  const totalPendente  = pending.reduce((s, a) => s + a.price, 0);
  const ticketMedio    = completed.length > 0 ? totalReceita / completed.length : 0;

  // Monthly chart for last 6 months
  const chartData = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
      const mo = d.getMonth(), yr = d.getFullYear();
      const val = appointments
        .filter(a => { const ad = new Date(a.date); return a.status === "COMPLETED" && ad.getMonth() === mo && ad.getFullYear() === yr; })
        .reduce((s, a) => s + a.price, 0);
      return { label: MONTHS_PT[mo], value: val };
    });
  }, [appointments]);

  const maxChart = Math.max(...chartData.map(d => d.value), 1);

  // Breakdown by service
  const byService = useMemo(() => {
    const map: Record<string, { name: string; count: number; total: number }> = {};
    completed.forEach(a => {
      if (!map[a.service.name]) map[a.service.name] = { name: a.service.name, count: 0, total: 0 };
      map[a.service.name].count++;
      map[a.service.name].total += a.price;
    });
    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [completed]);

  const card: React.CSSProperties = {
    background: "white", borderRadius: 20, padding: "20px", border: "1px solid #F0E0E5",
    boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
  };

  const tabBtn = (t: typeof tab): React.CSSProperties => ({
    padding: "8px 18px", borderRadius: 10, fontSize: "0.83rem", fontWeight: 600,
    border: tab === t ? "none" : "1px solid #EDD8DC",
    background: tab === t ? "linear-gradient(135deg, #C97B8E, #A85E72)" : "white",
    color: tab === t ? "white" : "#9B8A8F", cursor: "pointer", fontFamily: "inherit",
  });

  const statusLabel: Record<string, { label: string; bg: string; color: string }> = {
    PENDING:   { label: "Pendente",   bg: "#FFFBEB", color: "#B45309" },
    CONFIRMED: { label: "Confirmado", bg: "#F0FDF4", color: "#15803D" },
    COMPLETED: { label: "Concluído",  bg: "#EFF6FF", color: "#1D4ED8" },
    CANCELLED: { label: "Cancelado",  bg: "#FEF2F2", color: "#B91C1C" },
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* Period selector */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {(Object.keys(PERIOD_LABELS) as Period[]).map(p => (
          <button key={p} onClick={() => setPeriod(p)} style={{
            padding: "7px 14px", borderRadius: 10, fontSize: "0.8rem", fontWeight: 600,
            border: period === p ? "none" : "1px solid #EDD8DC",
            background: period === p ? "linear-gradient(135deg, #C97B8E, #A85E72)" : "white",
            color: period === p ? "white" : "#9B8A8F", cursor: "pointer", fontFamily: "inherit",
            boxShadow: period === p ? "0 2px 8px rgba(201,123,142,0.3)" : "none",
          }}>{PERIOD_LABELS[p]}</button>
        ))}
      </div>

      {/* KPI cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 14 }}>
        <div style={{ ...card, background: "linear-gradient(135deg, #FEF0F3, #F9E8EC)", border: "1px solid #EDD8DC" }}>
          <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#A85E72", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 8 }}>Receita realizada</div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700, color: "#2D2A2B" }}>{formatCurrency(totalReceita)}</div>
          <div style={{ fontSize: "0.72rem", color: "#9B8A8F", marginTop: 4 }}>{completed.length} atendimento{completed.length !== 1 ? "s" : ""}</div>
        </div>
        <div style={card}>
          <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#7A6870", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 8 }}>A receber</div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700, color: "#B45309" }}>{formatCurrency(totalPendente)}</div>
          <div style={{ fontSize: "0.72rem", color: "#9B8A8F", marginTop: 4 }}>{pending.length} pendente{pending.length !== 1 ? "s" : ""}</div>
        </div>
        <div style={card}>
          <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#7A6870", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 8 }}>Ticket médio</div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700, color: "#2D2A2B" }}>{formatCurrency(ticketMedio)}</div>
          <div style={{ fontSize: "0.72rem", color: "#9B8A8F", marginTop: 4 }}>por atendimento</div>
        </div>
        <div style={card}>
          <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#7A6870", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 8 }}>Total (período)</div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700, color: "#2D2A2B" }}>{formatCurrency(totalReceita + totalPendente)}</div>
          <div style={{ fontSize: "0.72rem", color: "#9B8A8F", marginTop: 4 }}>realizado + pendente</div>
        </div>
      </div>

      {/* Chart — 6 months bar */}
      <div style={card}>
        <div style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.9rem", marginBottom: 20 }}>📈 Receita mensal (últimos 6 meses)</div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 120 }}>
          {chartData.map((d, i) => {
            const h = maxChart > 0 ? Math.max((d.value / maxChart) * 100, d.value > 0 ? 4 : 0) : 0;
            const isLast = i === chartData.length - 1;
            return (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <div style={{ fontSize: "0.65rem", color: "#9B8A8F", fontWeight: 600, whiteSpace: "nowrap", maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {d.value > 0 ? formatCurrency(d.value).replace("R$ ", "R$") : ""}
                </div>
                <div style={{ width: "100%", height: `${h}%`, minHeight: d.value > 0 ? 4 : 0, background: isLast ? "linear-gradient(180deg, #C97B8E, #A85E72)" : "#F0E0E5", borderRadius: "6px 6px 0 0", transition: "height 0.3s" }} />
                <div style={{ fontSize: "0.68rem", color: isLast ? "#C97B8E" : "#9B8A8F", fontWeight: isLast ? 700 : 500 }}>{d.label}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={() => setTab("receitas")}  style={tabBtn("receitas")}>💚 Receitas ({completed.length})</button>
        <button onClick={() => setTab("pendentes")} style={tabBtn("pendentes")}>⏳ Pendentes ({pending.length})</button>
        <button onClick={() => setTab("servicos")}  style={tabBtn("servicos")}>✂️ Por serviço</button>
      </div>

      {/* Tab: Receitas */}
      {tab === "receitas" && (
        <div style={card}>
          {completed.length === 0 ? (
            <div style={{ textAlign: "center", padding: "32px 0", color: "#9B8A8F", fontSize: "0.875rem" }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>💸</div>
              Nenhuma receita no período selecionado.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr auto auto", gap: "8px 16px", padding: "0 4px 10px", borderBottom: "1px solid #F0E0E5", fontSize: "0.7rem", fontWeight: 700, color: "#9B8A8F", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                <span>Cliente / Serviço</span><span>Data</span><span style={{ textAlign: "right" }}>Valor</span>
              </div>
              {completed.map(a => (
                <div key={a.id} style={{ display: "grid", gridTemplateColumns: "1fr auto auto", gap: "8px 16px", padding: "11px 4px", borderBottom: "1px solid #FBF5F7", alignItems: "center" }}>
                  <div>
                    <div style={{ fontWeight: 600, color: "#2D2A2B", fontSize: "0.875rem" }}>{a.clientName}</div>
                    <div style={{ color: "#9B8A8F", fontSize: "0.75rem" }}>{a.service.name}</div>
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "#7A6870", whiteSpace: "nowrap" }}>
                    {new Date(a.date).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}
                    <span style={{ color: "#C0AEB3" }}> {a.startTime}</span>
                  </div>
                  <div style={{ fontWeight: 700, color: "#15803D", fontSize: "0.9rem", textAlign: "right", whiteSpace: "nowrap" }}>
                    {formatCurrency(a.price)}
                  </div>
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 4px 0", borderTop: "2px solid #F0E0E5", marginTop: 2 }}>
                <span style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.875rem" }}>Total</span>
                <span style={{ fontWeight: 700, color: "#C97B8E", fontSize: "1rem" }}>{formatCurrency(totalReceita)}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab: Pendentes */}
      {tab === "pendentes" && (
        <div style={card}>
          {pending.length === 0 ? (
            <div style={{ textAlign: "center", padding: "32px 0", color: "#9B8A8F", fontSize: "0.875rem" }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>✅</div>
              Nenhum pagamento pendente no período.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr auto auto auto", gap: "8px 12px", padding: "0 4px 10px", borderBottom: "1px solid #F0E0E5", fontSize: "0.7rem", fontWeight: 700, color: "#9B8A8F", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                <span>Cliente / Serviço</span><span>Data</span><span>Status</span><span style={{ textAlign: "right" }}>Valor</span>
              </div>
              {pending.map(a => {
                const st = statusLabel[a.status] || { label: a.status, bg: "#F3F4F6", color: "#6B7280" };
                return (
                  <div key={a.id} style={{ display: "grid", gridTemplateColumns: "1fr auto auto auto", gap: "8px 12px", padding: "11px 4px", borderBottom: "1px solid #FBF5F7", alignItems: "center" }}>
                    <div>
                      <div style={{ fontWeight: 600, color: "#2D2A2B", fontSize: "0.875rem" }}>{a.clientName}</div>
                      <div style={{ color: "#9B8A8F", fontSize: "0.75rem" }}>{a.service.name}</div>
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "#7A6870", whiteSpace: "nowrap" }}>
                      {new Date(a.date).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}
                      <span style={{ color: "#C0AEB3" }}> {a.startTime}</span>
                    </div>
                    <span style={{ fontSize: "0.68rem", fontWeight: 600, padding: "2px 8px", borderRadius: 100, background: st.bg, color: st.color, whiteSpace: "nowrap" }}>{st.label}</span>
                    <div style={{ fontWeight: 700, color: "#B45309", fontSize: "0.9rem", textAlign: "right", whiteSpace: "nowrap" }}>
                      {formatCurrency(a.price)}
                    </div>
                  </div>
                );
              })}
              <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 4px 0", borderTop: "2px solid #F0E0E5", marginTop: 2 }}>
                <span style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.875rem" }}>Total a receber</span>
                <span style={{ fontWeight: 700, color: "#B45309", fontSize: "1rem" }}>{formatCurrency(totalPendente)}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab: Por serviço */}
      {tab === "servicos" && (
        <div style={card}>
          {byService.length === 0 ? (
            <div style={{ textAlign: "center", padding: "32px 0", color: "#9B8A8F", fontSize: "0.875rem" }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>✂️</div>
              Nenhum serviço concluído no período.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {byService.map((s, i) => {
                const pct = totalReceita > 0 ? (s.total / totalReceita) * 100 : 0;
                return (
                  <div key={s.name}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
                      <div>
                        <span style={{ fontWeight: 600, color: "#2D2A2B", fontSize: "0.875rem" }}>{s.name}</span>
                        <span style={{ color: "#9B8A8F", fontSize: "0.75rem", marginLeft: 8 }}>{s.count}× · {formatCurrency(s.count > 0 ? s.total / s.count : 0)} médio</span>
                      </div>
                      <span style={{ fontWeight: 700, color: "#C97B8E", fontSize: "0.95rem" }}>{formatCurrency(s.total)}</span>
                    </div>
                    <div style={{ height: 8, background: "#F0E0E5", borderRadius: 100, overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${pct}%`, background: i === 0 ? "linear-gradient(90deg, #C97B8E, #A85E72)" : "#EDD8DC", borderRadius: 100, transition: "width 0.4s" }} />
                    </div>
                    <div style={{ fontSize: "0.68rem", color: "#9B8A8F", marginTop: 3 }}>{pct.toFixed(1)}% da receita</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
