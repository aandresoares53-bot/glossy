export const dynamic = 'force-dynamic'

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPhone } from "@/lib/utils";

export default async function ClientesPage() {
  const session = await auth();
  const userId = session!.user!.id!;

  const clients = await prisma.client.findMany({
    where: { userId },
    include: {
      _count: { select: { appointments: { where: { status: "COMPLETED" } } } },
      appointments: {
        where: { status: "COMPLETED" },
        orderBy: { date: "desc" },
        take: 1,
        include: { service: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.6rem,4vw,2.2rem)", fontWeight: 700, color: "#2D2A2B", lineHeight: 1.2, marginBottom: 6 }}>
          Clientes
        </h1>
        <p style={{ color: "#9B8A8F", fontSize: "0.9rem" }}>
          {clients.length} cliente{clients.length !== 1 ? "s" : ""} cadastrada{clients.length !== 1 ? "s" : ""}
        </p>
      </div>

      {clients.length === 0 ? (
        <div style={{ background: "white", borderRadius: 20, padding: "48px 24px", textAlign: "center", border: "1px solid #F0E0E5", boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>👥</div>
          <p style={{ color: "#9B8A8F", fontSize: "0.875rem" }}>Suas clientes aparecerão aqui depois do primeiro agendamento.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {clients.map((client) => (
            <div key={client.id} style={{ background: "white", borderRadius: 20, padding: "16px 18px", border: "1px solid #F0E0E5", boxShadow: "0 2px 12px rgba(0,0,0,0.04)", display: "flex", alignItems: "center", gap: 14 }}>
              {/* Avatar */}
              <div style={{ width: 46, height: 46, borderRadius: "50%", background: "linear-gradient(135deg, #FEF0F3, #F9E8EC)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: "#C97B8E", fontSize: "1.1rem", border: "1px solid #EDD8DC", flexShrink: 0 }}>
                {client.name.charAt(0).toUpperCase()}
              </div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, color: "#2D2A2B", fontSize: "0.95rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {client.name}
                </div>
                <div style={{ fontSize: "0.78rem", color: "#9B8A8F", marginTop: 2 }}>📱 {formatPhone(client.phone)}</div>
                {client.appointments[0] && (
                  <div style={{ fontSize: "0.73rem", color: "#C0AEB3", marginTop: 3 }}>
                    📅 Último: {client.appointments[0].service.name} · {new Date(client.appointments[0].date).toLocaleDateString("pt-BR")}
                  </div>
                )}
              </div>

              {/* Count */}
              <div style={{ textAlign: "center", flexShrink: 0 }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, color: "#C97B8E", fontSize: "1.3rem", lineHeight: 1 }}>
                  {client._count.appointments}
                </div>
                <div style={{ fontSize: "0.68rem", color: "#9B8A8F" }}>atend.</div>
              </div>

              {/* WhatsApp */}
              <a href={`https://wa.me/55${client.phone.replace(/\D/g,"")}`} target="_blank" rel="noopener noreferrer"
                style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 38, height: 38, borderRadius: 12, background: "#F0FDF4", color: "#15803D", textDecoration: "none", fontSize: 18, flexShrink: 0 }}>
                💬
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
