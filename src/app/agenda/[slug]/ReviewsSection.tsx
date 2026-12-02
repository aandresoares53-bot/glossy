"use client";

type Review = {
  id: string;
  clientName: string;
  rating: number;
  comment: string | null;
  createdAt: string;
};

export default function ReviewsSection({ reviews, avgRating }: { reviews: Review[]; avgRating: number }) {
  if (reviews.length === 0) return null;

  return (
    <div style={{ marginTop: 32 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
        <div style={{ height: 1, flex: 1, background: "#F0E0E5" }} />
        <div style={{ textAlign: "center" }}>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.1rem", fontWeight: 700, color: "#2D2A2B" }}>Avaliações</div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 4 }}>
            <span style={{ fontSize: "1.2rem" }}>{"⭐".repeat(Math.round(avgRating))}</span>
            <span style={{ fontWeight: 700, color: "#C97B8E", fontSize: "0.9rem" }}>{avgRating.toFixed(1)}</span>
            <span style={{ color: "#9B8A8F", fontSize: "0.78rem" }}>({reviews.length} {reviews.length === 1 ? "avaliação" : "avaliações"})</span>
          </div>
        </div>
        <div style={{ height: 1, flex: 1, background: "#F0E0E5" }} />
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {reviews.map((r) => (
          <div key={r.id} style={{ background: "white", borderRadius: 16, padding: "16px 18px", border: "1px solid #F0E0E5", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
              <div>
                <div style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.88rem" }}>{r.clientName}</div>
                <div style={{ fontSize: "0.85rem", marginTop: 2 }}>{"⭐".repeat(r.rating)}</div>
              </div>
              <div style={{ fontSize: "0.72rem", color: "#C0AEB3" }}>
                {new Date(r.createdAt).toLocaleDateString("pt-BR", { day: "numeric", month: "short" })}
              </div>
            </div>
            {r.comment && (
              <p style={{ color: "#6B6070", fontSize: "0.85rem", lineHeight: 1.5, margin: 0 }}>&ldquo;{r.comment}&rdquo;</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
