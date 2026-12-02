import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import BookingFlow from "./BookingFlow";
import ReviewsSection from "./ReviewsSection";

export default async function PublicBookingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await prisma.user.findUnique({
    where: { slug },
    select: {
      id: true, name: true, studioName: true, bio: true,
      address: true, phone: true, avatarUrl: true, pixKey: true,
      cancellationPolicy: true,
      subscriptionStatus: true, trialEndsAt: true, nextBillingDate: true,
    },
  });

  if (!user) notFound();

  const now = new Date();
  const isActive =
    user.subscriptionStatus === "TRIAL"
      ? user.trialEndsAt && now <= user.trialEndsAt
      : user.subscriptionStatus === "ACTIVE"
      ? !user.nextBillingDate || now <= user.nextBillingDate
      : false;

  const services = await prisma.service.findMany({
    where: { userId: user.id, active: true },
    orderBy: { name: "asc" },
  });

  const [workingHours, blockedDates, reviews] = await Promise.all([
    prisma.workingHours.findMany({ where: { userId: user.id, isActive: true } }),
    prisma.blockedDate.findMany({ where: { userId: user.id }, select: { date: true } }),
    prisma.review.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: { id: true, clientName: true, rating: true, comment: true, createdAt: true },
    }),
  ]);

  const avgRating = reviews.length > 0 ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  const displayName = user.studioName || user.name;
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div style={{ minHeight: "100vh", background: "#FDF8F6", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={{ background: "white", borderBottom: "1px solid #F3E5E8" }}>
        <div style={{ maxWidth: 560, margin: "0 auto", padding: "32px 20px", textAlign: "center" }}>
          {/* Avatar */}
          <div style={{ width: 80, height: 80, borderRadius: "50%", background: "linear-gradient(135deg, #FEF0F3, #F9E8EC)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", border: "2px solid #EDD8DC", overflow: "hidden" }}>
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt={displayName} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <span style={{ fontFamily: "'Playfair Display', serif", fontSize: "2rem", color: "#C97B8E", fontWeight: 700 }}>{initial}</span>
            )}
          </div>

          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.6rem", fontWeight: 700, color: "#2D2A2B", marginBottom: 6 }}>{displayName}</h1>

          {user.bio && <p style={{ color: "#9B8A8F", fontSize: "0.875rem", maxWidth: 320, margin: "0 auto 12px", lineHeight: 1.5 }}>{user.bio}</p>}

          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12, marginTop: 10 }}>
            {user.address && (
              <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: "0.78rem", color: "#9B8A8F" }}>
                📍 {user.address}
              </span>
            )}
            {user.phone && (
              <a href={`https://wa.me/55${user.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer"
                style={{ display: "flex", alignItems: "center", gap: 4, fontSize: "0.78rem", color: "#C97B8E", textDecoration: "none", fontWeight: 600 }}>
                💬 WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 560, margin: "0 auto", padding: "28px 16px 60px" }}>
        {!isActive ? (
          <div style={{ background: "white", borderRadius: 20, padding: "40px 24px", textAlign: "center", border: "1px solid #F0E0E5", boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🌸</div>
            <p style={{ color: "#9B8A8F", fontSize: "0.9rem" }}>Agenda temporariamente indisponível.</p>
          </div>
        ) : (
          <>
            {(() => {
            // Use phone field; if empty, fall back to pixKey when it looks like a phone number
            const pixAsPhone = user.pixKey ? user.pixKey.replace(/\D/g, "") : "";
            const resolvedPhone = user.phone || (pixAsPhone.length >= 10 && pixAsPhone.length <= 11 ? pixAsPhone : "");
            return <BookingFlow userId={user.id} services={services} workingHours={workingHours} nailDesignerPhone={resolvedPhone} nailDesignerName={displayName} blockedDates={blockedDates.map(d => { const dt = d.date; return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth()+1).padStart(2,"0")}-${String(dt.getUTCDate()).padStart(2,"0")}`; })} pixKey={user.pixKey} cancellationPolicy={user.cancellationPolicy} />;
          })()}
            <ReviewsSection reviews={reviews.map(r => ({ ...r, createdAt: r.createdAt.toISOString() }))} avgRating={avgRating} />
          </>
        )}
      </div>
    </div>
  );
}
