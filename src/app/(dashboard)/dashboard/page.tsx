export const dynamic = 'force-dynamic'

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCurrency, generateSlug } from "@/lib/utils";
import CopyLinkButton from "@/components/shared/CopyLinkButton";
import LembretesPopup from "@/components/shared/LembretesPopup";

export default async function DashboardPage() {
  const session = await auth();
  const userId = session!.user!.id!;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59);

  const dayAfterTomorrow = new Date(tomorrow);
  dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);

  const [todayAppointments, tomorrowAppointments, monthAppointments, totalClients, user, referralCount] = await Promise.all([
    prisma.appointment.findMany({
      where: { userId, date: { gte: today, lt: tomorrow }, status: { not: "CANCELLED" } },
      include: { service: true },
      orderBy: { startTime: "asc" },
    }),
    prisma.appointment.findMany({
      where: { userId, date: { gte: tomorrow, lt: dayAfterTomorrow }, status: { in: ["PENDING", "CONFIRMED"] } },
      include: { service: true },
      orderBy: { startTime: "asc" },
    }),
    prisma.appointment.findMany({
      where: { userId, date: { gte: startOfMonth, lte: endOfMonth }, status: { not: "CANCELLED" } },
    }),
    prisma.client.count({ where: { userId } }),
    prisma.user.findUnique({ where: { id: userId }, select: { slug: true, studioName: true, name: true } }),
    prisma.user.count({ where: { referredById: userId } }),
  ]);

  // Auto-generate slug for users registered before slug was introduced
  if (user && !user.slug) {
    const baseSlug = generateSlug(user.studioName || user.name || "profissional");
    let slug = baseSlug;
    let counter = 1;
    while (await prisma.user.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter++}`;
    }
    await prisma.user.update({ where: { id: userId }, data: { slug } });
    user.slug = slug;
  }

  const monthRevenue = monthAppointments.reduce((acc, a) => acc + a.price, 0);
  const confirmedToday = todayAppointments.filter((a) => a.status === "CONFIRMED" || a.status === "PENDING").length;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://glossy-tau.vercel.app";
  const bookingLink = `${appUrl}/agenda/${user?.slug}`;
  const referralLink = `${appUrl}/cadastro?ref=${user?.slug}`;

  const monthName = today.toLocaleDateString("pt-BR", { month: "long" });

  const stats = [
    { label: "Hoje", value: confirmedToday, sub: "agendamento" + (confirmedToday !== 1 ? "s" : ""), emoji: "📅", accent: "#C97B8E" },
    { label: monthName.charAt(0).toUpperCase() + monthName.slice(1), value: formatCurrency(monthRevenue), sub: "faturamento previsto", emoji: "💰", accent: "#7B9EC9" },
    { label: "Clientes", value: totalClients, sub: "cadastrada" + (totalClients !== 1 ? "s" : ""), emoji: "👥", accent: "#9EC97B" },
    { label: "No mês", value: monthAppointments.length, sub: "agendamento" + (monthAppointments.length !== 1 ? "s" : ""), emoji: "📊", accent: "#C9A07B" },
  ];

  const tomorrowLabel = tomorrow.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <LembretesPopup appointments={tomorrowAppointments} dateLabel={tomorrowLabel} />
      {/* Header */}
      <div>
        <h1 style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: "clamp(1.6rem, 4vw, 2.2rem)",
          fontWeight: 700, color: "#2D2A2B",
          lineHeight: 1.2, marginBottom: 6,
        }}>
          Olá, {user?.studioName || user?.name} ✨
        </h1>
        <p style={{ color: "#9B8A8F", fontSize: "0.9rem" }}>
          {today.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}
        </p>
      </div>

      {/* Stats grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 14 }} className="stats-grid">
        {stats.map((s) => (
          <div key={s.label} style={{
            background: "white",
            borderRadius: 20, padding: "20px 18px",
            border: "1px solid #F0E0E5",
            boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
            position: "relative", overflow: "hidden",
          }}>
            <div style={{
              position: "absolute", top: -16, right: -16,
              width: 70, height: 70, borderRadius: "50%",
              background: s.accent + "14",
            }} />
            <div style={{ fontSize: 22, marginBottom: 10 }}>{s.emoji}</div>
            <div style={{ fontSize: "0.72rem", fontWeight: 600, color: "#9B8A8F", textTransform: "uppercase" as const, letterSpacing: "0.5px", marginBottom: 4 }}>
              {s.label}
            </div>
            <div style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: "1.8rem", fontWeight: 700,
              color: "#2D2A2B", lineHeight: 1,
            }}>
              {s.value}
            </div>
            <div style={{ fontSize: "0.75rem", color: "#9B8A8F", marginTop: 4 }}>{s.sub}</div>
          </div>
        ))}
        <style>{`@media(min-width:600px){ .stats-grid{ grid-template-columns: repeat(4,1fr) !important; } }`}</style>
      </div>

      {/* Booking link */}
      <div style={{
        background: "white", borderRadius: 20, padding: "20px",
        border: "1px solid #F0E0E5",
        boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "linear-gradient(135deg, #FEF0F3, #F9E8EC)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18, border: "1px solid #EDD8DC",
          }}>🔗</div>
          <div>
            <h2 style={{ fontSize: "0.95rem", fontWeight: 700, color: "#2D2A2B" }}>Seu link de agendamento</h2>
            <p style={{ fontSize: "0.78rem", color: "#9B8A8F" }}>Compartilhe no Instagram e WhatsApp</p>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
          <div style={{
            flex: 1, background: "#FBF5F7",
            borderRadius: 12, padding: "11px 14px",
            fontSize: "0.82rem", color: "#7A6870",
            border: "1px solid #EDD8DC",
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" as const,
          }}>
            {bookingLink}
          </div>
          <CopyLinkButton link={bookingLink} />
        </div>
      </div>

      {/* Referral link */}
      <div style={{ background: "white", borderRadius: 20, padding: "20px", border: "1px solid #F0E0E5", boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg, #FEF0F3, #F9E8EC)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, border: "1px solid #EDD8DC" }}>🎁</div>
          <div>
            <h2 style={{ fontSize: "0.95rem", fontWeight: 700, color: "#2D2A2B" }}>Indique e ganhe</h2>
            <p style={{ fontSize: "0.78rem", color: "#9B8A8F" }}>
              {referralCount > 0
                ? `${referralCount} indicada${referralCount !== 1 ? "s" : ""} · +${referralCount * 15} dias ganhos`
                : "Indique uma colega e ganhe +15 dias por indicação confirmada"}
            </p>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
          <div style={{ flex: 1, background: "#FBF5F7", borderRadius: 12, padding: "11px 14px", fontSize: "0.82rem", color: "#7A6870", border: "1px solid #EDD8DC", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" as const }}>
            {referralLink}
          </div>
          <CopyLinkButton link={referralLink} />
        </div>
      </div>

      {/* Today's agenda */}
      <div style={{
        background: "white", borderRadius: 20, padding: "20px",
        border: "1px solid #F0E0E5",
        boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "linear-gradient(135deg, #FEF0F3, #F9E8EC)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18, border: "1px solid #EDD8DC",
          }}>📋</div>
          <h2 style={{ fontSize: "0.95rem", fontWeight: 700, color: "#2D2A2B" }}>Agenda de hoje</h2>
        </div>

        {todayAppointments.length === 0 ? (
          <div style={{ textAlign: "center", padding: "32px 0" }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🌸</div>
            <p style={{ color: "#9B8A8F", fontSize: "0.875rem" }}>Nenhum agendamento para hoje.</p>
            <p style={{ color: "#C0AEB3", fontSize: "0.78rem", marginTop: 4 }}>Aproveite para descansar! ✨</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {todayAppointments.map((apt) => (
              <div key={apt.id} style={{
                display: "flex", alignItems: "center", gap: 14,
                padding: "14px 16px", borderRadius: 14,
                background: "#FBF5F7", border: "1px solid #F0E0E5",
              }}>
                <div style={{
                  textAlign: "center", minWidth: 50,
                  background: "white", borderRadius: 10,
                  padding: "6px 8px", border: "1px solid #EDD8DC",
                }}>
                  <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "#C97B8E" }}>{apt.startTime}</div>
                  <div style={{ fontSize: "0.68rem", color: "#9B8A8F" }}>{apt.endTime}</div>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: "0.9rem", fontWeight: 600, color: "#2D2A2B" }}>{apt.clientName}</div>
                  <div style={{ fontSize: "0.78rem", color: "#9B8A8F", marginTop: 2 }}>{apt.service.name}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: "0.9rem", fontWeight: 700, color: "#2D2A2B" }}>{formatCurrency(apt.price)}</div>
                  <StatusBadge status={apt.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { bg: string; color: string; label: string }> = {
    PENDING:   { bg: "#FFFBEB", color: "#B45309", label: "Pendente" },
    CONFIRMED: { bg: "#F0FDF4", color: "#15803D", label: "Confirmado" },
    COMPLETED: { bg: "#EFF6FF", color: "#1D4ED8", label: "Concluído" },
    CANCELLED: { bg: "#FEF2F2", color: "#B91C1C", label: "Cancelado" },
  };
  const s = map[status] || { bg: "#F3F4F6", color: "#6B7280", label: status };
  return (
    <span style={{
      fontSize: "0.68rem", fontWeight: 600,
      padding: "2px 8px", borderRadius: 100,
      background: s.bg, color: s.color,
      marginTop: 4, display: "inline-block",
    }}>
      {s.label}
    </span>
  );
}
