"use client";

import { useEffect, useState } from "react";

const VAPID_PUBLIC = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || "";

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

export default function PushSetup() {
  const [status, setStatus] = useState<"idle" | "granted" | "denied" | "unsupported">("idle");
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!("Notification" in window) || !("serviceWorker" in navigator) || !VAPID_PUBLIC) {
      setStatus("unsupported");
      return;
    }
    if (Notification.permission === "granted") { setStatus("granted"); return; }
    if (Notification.permission === "denied") { setStatus("denied"); return; }
    // Show prompt after short delay if not yet decided
    const timer = setTimeout(() => setShown(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  async function subscribe() {
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC),
      });
      await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sub.toJSON()),
      });
      setStatus("granted");
      setShown(false);
    } catch {
      setStatus("denied");
      setShown(false);
    }
  }

  if (status === "granted" || status === "denied" || status === "unsupported" || !shown) return null;

  return (
    <div style={{
      position: "fixed", bottom: 80, left: "50%", transform: "translateX(-50%)",
      background: "white", borderRadius: 16, padding: "16px 20px",
      boxShadow: "0 8px 30px rgba(0,0,0,0.15)", zIndex: 999,
      maxWidth: 320, width: "calc(100% - 32px)",
      fontFamily: "'Plus Jakarta Sans', sans-serif",
      border: "1px solid #EDD8DC",
    }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
        <span style={{ fontSize: 24, flexShrink: 0 }}>🔔</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.9rem", marginBottom: 4 }}>
            Ativar notificações
          </div>
          <div style={{ color: "#9B8A8F", fontSize: "0.78rem", lineHeight: 1.4, marginBottom: 12 }}>
            Receba alertas no celular quando uma cliente agendar.
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={subscribe}
              style={{ flex: 1, padding: "8px", borderRadius: 10, border: "none",
                background: "linear-gradient(135deg, #C97B8E, #A85E72)", color: "white",
                fontWeight: 700, fontSize: "0.8rem", cursor: "pointer", fontFamily: "inherit" }}>
              Ativar
            </button>
            <button onClick={() => setShown(false)}
              style={{ flex: 1, padding: "8px", borderRadius: 10, border: "1.5px solid #EDD8DC",
                background: "white", color: "#9B8A8F", fontWeight: 600, fontSize: "0.8rem",
                cursor: "pointer", fontFamily: "inherit" }}>
              Agora não
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
