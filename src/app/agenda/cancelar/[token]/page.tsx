"use client";

import { useState, useEffect, Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";

type AppointmentInfo = {
  id: string;
  clientName: string;
  serviceName: string;
  date: string;
  startTime: string;
  endTime: string;
  status: string;
};

function CancelarContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const token = params.token as string;
  const appointmentId = searchParams.get("appointmentId");

  const [appointment, setAppointment] = useState<AppointmentInfo | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [cancelled, setCancelled] = useState(false);

  useEffect(() => {
    if (!token || !appointmentId) { setError("Link inválido."); setLoading(false); return; }
    fetch(`/api/appointments/cancel/${token}?appointmentId=${appointmentId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) setError(data.error);
        else setAppointment(data);
      })
      .catch(() => setError("Erro ao carregar agendamento."))
      .finally(() => setLoading(false));
  }, [token, appointmentId]);

  async function handleCancel() {
    if (!appointmentId) return;
    setCancelling(true);
    const res = await fetch(`/api/appointments/cancel/${token}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ appointmentId }),
    });
    const data = await res.json();
    setCancelling(false);
    if (res.ok) {
      setCancelled(true);
    } else {
      setError(data.error || "Erro ao cancelar.");
    }
  }

  const dateStr = appointment
    ? new Date(appointment.date + "T12:00:00").toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })
    : "";

  return (
    <div style={{ width: "100%", maxWidth: 420 }}>
      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, fontWeight: 700, color: "#C97B8E" }}>
          Glossy
        </span>
      </div>

      <div style={{
        background: "white", borderRadius: 24, padding: "36px 28px",
        border: "1px solid #F0E0E5",
        boxShadow: "0 8px 40px rgba(201,123,142,0.12)",
      }}>
        {loading && (
          <div style={{ textAlign: "center", padding: "32px 0", color: "#9B8A8F" }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>⏳</div>
            <p>Carregando...</p>
          </div>
        )}

        {!loading && error && !cancelled && (
          <div style={{ textAlign: "center", padding: "32px 0" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.4rem", fontWeight: 700, color: "#2D2A2B", marginBottom: 8 }}>
              Link inválido
            </h2>
            <p style={{ color: "#9B8A8F", fontSize: "0.9rem" }}>{error}</p>
          </div>
        )}

        {!loading && cancelled && (
          <div style={{ textAlign: "center", padding: "32px 0" }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>✅</div>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700, color: "#2D2A2B", marginBottom: 8 }}>
              Cancelado com sucesso
            </h2>
            <p style={{ color: "#9B8A8F", fontSize: "0.9rem" }}>
              Seu agendamento foi cancelado. Esperamos te ver em breve! 💅
            </p>
          </div>
        )}

        {!loading && !error && !cancelled && appointment && (
          <>
            {appointment.status === "CANCELLED" ? (
              <div style={{ textAlign: "center", padding: "16px 0" }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>ℹ️</div>
                <p style={{ color: "#9B8A8F" }}>Este agendamento já foi cancelado.</p>
              </div>
            ) : (
              <>
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.4rem", fontWeight: 700, color: "#2D2A2B", marginBottom: 6 }}>
                  Cancelar agendamento
                </h2>
                <p style={{ color: "#9B8A8F", fontSize: "0.85rem", marginBottom: 24 }}>
                  Tem certeza que deseja cancelar este agendamento?
                </p>

                <div style={{ background: "#FBF5F7", borderRadius: 16, padding: "16px 18px", border: "1px solid #EDD8DC", marginBottom: 24 }}>
                  {[
                    ["👤", appointment.clientName],
                    ["💅", appointment.serviceName],
                    ["📅", dateStr.charAt(0).toUpperCase() + dateStr.slice(1)],
                    ["⏰", `${appointment.startTime} – ${appointment.endTime}`],
                  ].map(([icon, value]) => (
                    <div key={icon} style={{ display: "flex", gap: 10, alignItems: "center", padding: "7px 0", borderBottom: "1px solid #F0E0E5" }}>
                      <span style={{ fontSize: "1rem", width: 22 }}>{icon}</span>
                      <span style={{ fontSize: "0.88rem", color: "#2D2A2B", fontWeight: 500 }}>{value}</span>
                    </div>
                  ))}
                </div>

                {error && (
                  <div style={{ background: "#FFF0F0", border: "1px solid #FFD5D5", color: "#C0392B", borderRadius: 12, padding: "10px 14px", fontSize: "0.85rem", marginBottom: 16 }}>
                    {error}
                  </div>
                )}

                <button
                  onClick={handleCancel}
                  disabled={cancelling}
                  style={{
                    width: "100%", padding: "14px", borderRadius: 14, border: "none",
                    background: cancelling ? "#EDD8DC" : "linear-gradient(135deg, #EF4444, #DC2626)",
                    color: "white", fontWeight: 700, fontSize: "0.95rem",
                    cursor: cancelling ? "not-allowed" : "pointer",
                    fontFamily: "inherit",
                    boxShadow: cancelling ? "none" : "0 4px 16px rgba(239,68,68,0.3)",
                  }}
                >
                  {cancelling ? "Cancelando..." : "Confirmar cancelamento"}
                </button>
                <p style={{ textAlign: "center", fontSize: "0.75rem", color: "#C0AEB3", marginTop: 10 }}>
                  O cancelamento só é permitido com pelo menos 2h de antecedência.
                </p>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function CancelarPage() {
  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #FDF8F6 0%, #F9EEF1 50%, #FDF8F6 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: "2rem 1.5rem",
      fontFamily: "'Plus Jakarta Sans', sans-serif",
    }}>
      <link
        href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />
      <Suspense fallback={
        <div style={{ textAlign: "center", color: "#9B8A8F" }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>⏳</div>
          <p>Carregando...</p>
        </div>
      }>
        <CancelarContent />
      </Suspense>
    </div>
  );
}
