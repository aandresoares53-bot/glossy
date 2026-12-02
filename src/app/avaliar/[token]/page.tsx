"use client";

import { useState, useEffect, Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";

type AppointmentInfo = {
  id: string;
  clientName: string;
  serviceName: string;
  professionalName: string;
  date: string;
};

function AvaliarContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const token = params.token as string;
  const appointmentId = searchParams.get("appointmentId");

  const [info, setInfo] = useState<AppointmentInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [alreadyReviewed, setAlreadyReviewed] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token || !appointmentId) { setInvalid(true); setLoading(false); return; }
    fetch(`/api/reviews/validate?token=${token}&appointmentId=${appointmentId}`)
      .then((r) => r.json())
      .then((data) => {
        if (!data.valid) { setInvalid(true); return; }
        if (data.alreadyReviewed) { setAlreadyReviewed(true); setInfo(data.appointment); return; }
        setInfo(data.appointment);
      })
      .catch(() => setInvalid(true))
      .finally(() => setLoading(false));
  }, [token, appointmentId]);

  async function handleSubmit() {
    if (!rating || !appointmentId) return;
    setSubmitting(true); setError("");
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, appointmentId, rating, comment }),
    });
    setSubmitting(false);
    if (res.ok) { setSubmitted(true); }
    else { const d = await res.json(); setError(d.error || "Erro ao enviar avaliação."); }
  }

  return (
    <div style={{ width: "100%", maxWidth: 420 }}>
      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, fontWeight: 700, color: "#C97B8E" }}>
          Glossy
        </span>
      </div>

      <div style={{ background: "white", borderRadius: 24, padding: "36px 28px", border: "1px solid #F0E0E5", boxShadow: "0 8px 40px rgba(201,123,142,0.12)" }}>
        {loading && (
          <div style={{ textAlign: "center", padding: "32px 0", color: "#9B8A8F" }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>⏳</div>
            <p>Carregando...</p>
          </div>
        )}

        {!loading && invalid && (
          <div style={{ textAlign: "center", padding: "32px 0" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.4rem", fontWeight: 700, color: "#2D2A2B", marginBottom: 8 }}>Link inválido</h2>
            <p style={{ color: "#9B8A8F", fontSize: "0.9rem" }}>Este link de avaliação não é válido ou expirou.</p>
          </div>
        )}

        {!loading && alreadyReviewed && info && (
          <div style={{ textAlign: "center", padding: "32px 0" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.4rem", fontWeight: 700, color: "#2D2A2B", marginBottom: 8 }}>Já avaliado!</h2>
            <p style={{ color: "#9B8A8F", fontSize: "0.9rem" }}>Você já avaliou este atendimento. Obrigada! 💅</p>
          </div>
        )}

        {!loading && submitted && (
          <div style={{ textAlign: "center", padding: "32px 0" }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>🌸</div>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700, color: "#2D2A2B", marginBottom: 8 }}>Obrigada pela avaliação!</h2>
            <p style={{ color: "#9B8A8F", fontSize: "0.9rem" }}>Sua opinião ajuda muito {info?.professionalName}. 💅</p>
            <div style={{ marginTop: 20, fontSize: "1.5rem" }}>
              {Array.from({ length: 5 }, (_, i) => i < rating ? "⭐" : "☆").join("")}
            </div>
          </div>
        )}

        {!loading && !invalid && !alreadyReviewed && !submitted && info && (
          <>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.4rem", fontWeight: 700, color: "#2D2A2B", marginBottom: 6 }}>
              Como foi seu atendimento?
            </h2>
            <p style={{ color: "#9B8A8F", fontSize: "0.85rem", marginBottom: 24 }}>
              Avalie seu atendimento com <strong>{info.professionalName}</strong>
            </p>

            <div style={{ background: "#FBF5F7", borderRadius: 14, padding: "14px 16px", border: "1px solid #EDD8DC", marginBottom: 24 }}>
              <div style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.9rem" }}>💅 {info.serviceName}</div>
              <div style={{ fontSize: "0.78rem", color: "#9B8A8F", marginTop: 4 }}>
                {new Date(info.date + "T12:00:00").toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}
              </div>
            </div>

            {/* Stars */}
            <div style={{ textAlign: "center", marginBottom: 24 }}>
              <p style={{ fontSize: "0.78rem", fontWeight: 700, color: "#7A6870", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 14 }}>
                Sua nota
              </p>
              <div style={{ display: "flex", justifyContent: "center", gap: 8 }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHovered(star)}
                    onMouseLeave={() => setHovered(0)}
                    style={{ background: "none", border: "none", cursor: "pointer", fontSize: "2.4rem", lineHeight: 1, padding: "4px", transition: "transform 0.15s", transform: (hovered || rating) >= star ? "scale(1.15)" : "scale(1)" }}
                  >
                    {(hovered || rating) >= star ? "⭐" : "☆"}
                  </button>
                ))}
              </div>
              {rating > 0 && (
                <p style={{ fontSize: "0.82rem", color: "#C97B8E", fontWeight: 600, marginTop: 8 }}>
                  {["", "Ruim", "Regular", "Bom", "Muito bom", "Excelente!"][rating]}
                </p>
              )}
            </div>

            {/* Comment */}
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: "block", fontSize: "0.72rem", fontWeight: 700, color: "#7A6870", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 7 }}>
                Comentário (opcional)
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Conte como foi sua experiência..."
                rows={3}
                style={{ width: "100%", background: "#FBF5F7", borderRadius: 14, padding: "12px 14px", fontSize: "0.9rem", color: "#2D2A2B", fontFamily: "inherit", outline: "none", border: "2px solid #EDD8DC", resize: "none", boxSizing: "border-box" }}
              />
            </div>

            {error && (
              <div style={{ background: "#FFF0F0", border: "1px solid #FFD5D5", color: "#C0392B", borderRadius: 12, padding: "10px 14px", fontSize: "0.85rem", marginBottom: 16 }}>
                {error}
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={!rating || submitting}
              style={{ width: "100%", padding: "14px", borderRadius: 14, border: "none", background: !rating || submitting ? "#EDD8DC" : "linear-gradient(135deg, #C97B8E, #A85E72)", color: "white", fontWeight: 700, fontSize: "0.95rem", cursor: !rating || submitting ? "not-allowed" : "pointer", fontFamily: "inherit", boxShadow: !rating || submitting ? "none" : "0 4px 16px rgba(201,123,142,0.35)", transition: "all 0.2s" }}
            >
              {submitting ? "Enviando..." : "Enviar avaliação ✓"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default function AvaliarPage() {
  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #FDF8F6 0%, #F9EEF1 50%, #FDF8F6 100%)", display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem 1.5rem", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
      <Suspense fallback={<div style={{ textAlign: "center", color: "#9B8A8F" }}><div style={{ fontSize: 32, marginBottom: 12 }}>⏳</div><p>Carregando...</p></div>}>
        <AvaliarContent />
      </Suspense>
    </div>
  );
}
