"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { generatePixPayload } from "@/lib/pix";

const TIMER_SECONDS = 30 * 60; // 30 minutos

export function PixQrCode({
  pixKey,
  merchantName,
  amount,
}: {
  pixKey: string;
  merchantName: string;
  amount?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [seconds, setSeconds] = useState(TIMER_SECONDS);
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    const payload = generatePixPayload(pixKey, merchantName, amount);
    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, payload, {
        width: 220,
        margin: 2,
        color: { dark: "#2D2A2B", light: "#FFFFFF" },
      });
    }
  }, [pixKey, merchantName, amount]);

  useEffect(() => {
    const interval = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) { clearInterval(interval); setExpired(true); return 0; }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <div style={{ background: "white", borderRadius: 20, padding: 16, border: "1px solid #EDD8DC", boxShadow: "0 2px 12px rgba(0,0,0,0.06)", position: "relative" }}>
        <canvas ref={canvasRef} style={{ display: "block", borderRadius: 8, opacity: expired ? 0.3 : 1 }} />
        {expired && (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(255,255,255,0.7)", borderRadius: 20 }}>
            <div style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 12, padding: "10px 16px", textAlign: "center" }}>
              <div style={{ fontSize: "1.2rem" }}>⏰</div>
              <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "#B91C1C", marginTop: 4 }}>QR Code expirado</div>
              <div style={{ fontSize: "0.72rem", color: "#9B8A8F", marginTop: 2 }}>Recarregue a página</div>
            </div>
          </div>
        )}
      </div>
      {!expired ? (
        <div style={{ display: "flex", alignItems: "center", gap: 6, background: seconds < 300 ? "#FEF2F2" : "#F0FDF4", borderRadius: 100, padding: "6px 14px", border: `1px solid ${seconds < 300 ? "#FECACA" : "#BBF7D0"}` }}>
          <span style={{ fontSize: "0.75rem" }}>⏱</span>
          <span style={{ fontSize: "0.78rem", fontWeight: 700, color: seconds < 300 ? "#B91C1C" : "#15803D", fontVariantNumeric: "tabular-nums" }}>
            Expira em {mm}:{ss}
          </span>
        </div>
      ) : null}
    </div>
  );
}
