export const dynamic = 'force-dynamic'

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ServicoForm from "./ServicoForm";
import ServicoCard from "./ServicoCard";

export default async function ServicosPage() {
  const session = await auth();
  const userId = session!.user!.id!;

  const services = await prisma.service.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.6rem,4vw,2.2rem)", fontWeight: 700, color: "#2D2A2B", lineHeight: 1.2, marginBottom: 6 }}>
            Serviços
          </h1>
          <p style={{ color: "#9B8A8F", fontSize: "0.9rem" }}>Gerencie seus serviços e preços</p>
        </div>
        <ServicoForm />
      </div>

      {services.length === 0 ? (
        <div style={{ background: "white", borderRadius: 20, padding: "48px 24px", textAlign: "center", border: "1px solid #F0E0E5", boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>✂️</div>
          <p style={{ color: "#9B8A8F", fontSize: "0.875rem", marginBottom: 20 }}>Você ainda não cadastrou nenhum serviço.</p>
          <ServicoForm label="+ Cadastrar primeiro serviço" />
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 14 }} className="services-grid">
          {services.map((service) => (
            <ServicoCard key={service.id} service={service} />
          ))}
          <style>{`@media(max-width:600px){ .services-grid{ grid-template-columns: 1fr !important; } }`}</style>
        </div>
      )}
    </div>
  );
}
