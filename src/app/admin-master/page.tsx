export const dynamic = 'force-dynamic'

import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import AdminMasterClient from "./AdminMasterClient";

export default async function AdminMasterPage() {
  const session = await auth();
  if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) {
    redirect("/dashboard");
  }

  const [users, appointments, services, clients, paymentRequests] = await Promise.all([
    prisma.user.findMany({
      where: { role: "NAIL_DESIGNER" },
      select: {
        id: true, name: true, email: true, studioName: true, phone: true, pixKey: true, slug: true,
        subscriptionStatus: true, trialEndsAt: true, nextBillingDate: true,
        lastPaymentDate: true, createdAt: true,
        _count: { select: { appointments: true, services: true, clients: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.appointment.findMany({
      select: {
        id: true, clientName: true, clientPhone: true, date: true,
        startTime: true, endTime: true, status: true, price: true,
        service: { select: { name: true } },
        user: { select: { name: true, studioName: true } },
      },
      orderBy: { date: "desc" },
      take: 200,
    }),
    prisma.service.findMany({
      select: {
        id: true, name: true, price: true, duration: true, active: true,
        user: { select: { name: true, studioName: true } },
      },
      orderBy: { name: "asc" },
    }),
    prisma.client.findMany({
      select: {
        id: true, name: true, phone: true, notes: true, createdAt: true,
        user: { select: { name: true, studioName: true } },
        _count: { select: { appointments: true } },
      },
      orderBy: { name: "asc" },
    }),
    prisma.paymentRequest.findMany({
      where: { status: { in: ["PENDING", "AWAITING_CONFIRMATION"] } },
      include: { user: { select: { name: true, email: true, studioName: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div style={{ minHeight: "100vh", background: "#FDF8F6", padding: 16, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700, color: "#2D2A2B" }}>Admin Master</h1>
          <p style={{ color: "#9B8A8F", marginTop: 4, fontSize: "0.875rem" }}>
            {users.length} profissionais · {appointments.length} agendamentos · {services.length} serviços · {clients.length} clientes
          </p>
        </div>
        <AdminMasterClient
          users={users.map(u => ({ ...u, trialEndsAt: u.trialEndsAt?.toISOString() ?? null, nextBillingDate: u.nextBillingDate?.toISOString() ?? null, lastPaymentDate: u.lastPaymentDate?.toISOString() ?? null, createdAt: u.createdAt.toISOString() }))}
          appointments={appointments.map(a => ({ ...a, date: a.date.toISOString() }))}
          services={services}
          clients={clients.map(c => ({ ...c, createdAt: c.createdAt.toISOString() }))}
          pendingPayments={paymentRequests.map(pr => ({ id: pr.id, userId: pr.userId, txId: pr.txId, amount: pr.amount, status: pr.status, createdAt: pr.createdAt.toISOString(), userName: pr.user.name, userEmail: pr.user.email, studioName: pr.user.studioName }))}
        />
      </div>
    </div>
  );
}
