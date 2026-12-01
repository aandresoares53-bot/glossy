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

  const users = await prisma.user.findMany({
    where: { role: "NAIL_DESIGNER" },
    select: {
      id: true, name: true, email: true, studioName: true,
      subscriptionStatus: true, trialEndsAt: true, nextBillingDate: true,
      lastPaymentDate: true, createdAt: true, slug: true,
      _count: { select: { appointments: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const paymentRequests = await prisma.paymentRequest.findMany({
    where: { status: { in: ["PENDING", "AWAITING_CONFIRMATION"] } },
    include: { user: { select: { name: true, email: true, studioName: true } } },
    orderBy: { createdAt: "desc" },
  });

  const pendingPayments = paymentRequests.map((pr) => ({
    id: pr.id,
    userId: pr.userId,
    txId: pr.txId,
    amount: pr.amount,
    status: pr.status,
    createdAt: pr.createdAt.toISOString(),
    userName: pr.user.name,
    userEmail: pr.user.email,
    studioName: pr.user.studioName,
  }));

  return (
    <div className="min-h-screen bg-[#FDF8F6] p-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="font-display text-3xl text-[#2D2A2B]">Admin Master</h1>
          <p className="text-[#9B8A8F] mt-1">Gestão de Nail Designers · {users.length} cadastradas</p>
        </div>
        <AdminMasterClient users={users} pendingPayments={pendingPayments} />
      </div>
    </div>
  );
}
