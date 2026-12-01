"use client";

import { useState, useEffect } from "react";
import { formatCurrency } from "@/lib/utils";

type Appointment = {
  id: string;
  clientName: string;
  startTime: string;
  endTime: string;
  price: number;
  service: { name: string };
  status: string;
};

export default function LembretesPopup({ appointments, dateLabel }: { appointments: Appointment[]; dateLabel: string }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const key = `lembretes-dismissed-${new Date().toDateString()}`;
    if (!sessionStorage.getItem(key)) {
      setVisible(true);
    }
  }, []);

  function dismiss() {
    const key = `lembretes-dismissed-${new Date().toDateString()}`;
    try { sessionStorage.setItem(key, "1"); } catch {}
    setVisible(false);
  }

  if (!visible || appointments.length === 0) return null;

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 100, padding: 20,
    }}>
      <div style={{
        background: "white", borderRadius: 24, width: "100%", maxWidth: 440,
        boxShadow: "0 24px 60px rgba(0,0,0,0.2)", overflow: "hidden",
        fontFamily: "'Plus Jakarta Sans', sans-serif",
      }}>
        {/* Header */}
        <div style={{
          background: "linear-gradient(135deg, #C97B8E, #A85E72)",
          padding: "20px 24px", display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <div>
            <div style={{ color: "white", fontFamily: "'Playfair Display', serif", fontSize: "1.2rem", fontWeight: 700 }}>
              📅 Lembretes de amanhã
            </div>
            <div style={{ color: "rgba(255,255,255,0.8)", fontSize: "0.8rem", marginTop: 2, textTransform: "capitalize" }}>
              {dateLabel}
            </div>
          </div>
          <button onClick={dismiss} style={{
            background: "rgba(255,255,255,0.2)", border: "none", borderRadius: "50%",
            width: 32, height: 32, cursor: "pointer", color: "white", fontSize: 16,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>✕</button>
        </div>

        {/* Body */}
        <div style={{ padding: "20px 24px", maxHeight: "60vh", overflowY: "auto" }}>
          <p style={{ fontSize: "0.82rem", color: "#9B8A8F", marginBottom: 14 }}>
            Você tem <strong style={{ color: "#C97B8E" }}>{appointments.length} agendamento{appointments.length !== 1 ? "s" : ""}</strong> para amanhã:
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {appointments.map((apt) => (
              <div key={apt.id} style={{
                background: "#FBF5F7", borderRadius: 14, padding: "12px 14px",
                border: "1px solid #EDD8DC", display: "flex", alignItems: "center", gap: 12,
              }}>
                <div style={{
                  background: "linear-gradient(135deg, #C97B8E, #A85E72)",
                  borderRadius: 10, padding: "6px 10px", textAlign: "center", flexShrink: 0,
                }}>
                  <div style={{ color: "white", fontWeight: 700, fontSize: "0.9rem" }}>{apt.startTime}</div>
                  <div style={{ color: "rgba(255,255,255,0.75)", fontSize: "0.68rem" }}>{apt.endTime}</div>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.9rem" }}>{apt.clientName}</div>
                  <div style={{ fontSize: "0.78rem", color: "#9B8A8F", marginTop: 2 }}>{apt.service.name}</div>
                </div>
                <div style={{ fontWeight: 700, color: "#C97B8E", fontSize: "0.9rem", flexShrink: 0 }}>
                  {formatCurrency(apt.price)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div style={{ padding: "16px 24px", borderTop: "1px solid #F0E0E5" }}>
          <button onClick={dismiss} style={{
            width: "100%", padding: "12px", borderRadius: 14, border: "none",
            background: "linear-gradient(135deg, #C97B8E, #A85E72)", color: "white",
            fontWeight: 700, fontSize: "0.95rem", cursor: "pointer",
            fontFamily: "inherit", boxShadow: "0 4px 14px rgba(201,123,142,0.35)",
          }}>
            Entendi, bora trabalhar! 💅
          </button>
        </div>
      </div>
    </div>
  );
}
