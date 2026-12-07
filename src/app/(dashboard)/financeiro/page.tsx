import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkSubscription } from "@/lib/subscription";
import FinanceiroView from "./FinanceiroView";

export default async function FinanceiroPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  await checkSubscription(session.user.id);

  const twelveMonthsAgo = new Date();
  twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);
  twelveMonthsAgo.setDate(1);
  twelveMonthsAgo.setHours(0, 0, 0, 0);

  const appointments = await prisma.appointment.findMany({
    where: {
      userId: session.user.id,
      date: { gte: twelveMonthsAgo },
    },
    include: { service: true },
    orderBy: [{ date: "desc" }, { startTime: "desc" }],
  });

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.7rem", fontWeight: 700, color: "#2D2A2B", margin: 0 }}>
          💰 Financeiro
        </h1>
        <p style={{ color: "#9B8A8F", fontSize: "0.875rem", marginTop: 4 }}>
          Receitas e pagamentos dos últimos 12 meses
        </p>
      </div>
      <FinanceiroView appointments={appointments} />
    </div>
  );
}
