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
    where: { status: "AWAITING_CONFIRMATION" },
    include: { user: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="min-h-screen bg-[#FDF8F6] p-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="font-display text-3xl text-[#2D2A2B]">Admin Master</h1>
          <p className="text-[#9B8A8F] mt-1">Gestão de Nail Designers · {users.length} cadastradas</p>
        </div>

        {paymentRequests.length > 0 && (
          <div className="card-glossy p-5 mb-6 border-2 border-[#EDD8DC]">
            <h2 className="font-semibold text-[#2D2A2B] mb-4">
              ⚠️ Pagamentos aguardando confirmação ({paymentRequests.length})
            </h2>
            <div className="space-y-3">
              {paymentRequests.map((pr) => (
                <div key={pr.id} className="flex items-center justify-between p-3 bg-[#FDF8F6] rounded-xl border border-[#F3E5E8]">
                  <div>
                    <p className="font-medium text-[#2D2A2B] text-sm">{pr.user.name}</p>
                    <p className="text-xs text-[#9B8A8F]">{pr.user.email} · TxID: {pr.txId}</p>
                  </div>
                  <AdminApproveButton userId={pr.userId} />
                </div>
              ))}
            </div>
          </div>
        )}

        <AdminMasterClient users={users} />
      </div>
    </div>
  );
}

function AdminApproveButton({ userId }: { userId: string }) {
  return (
    <form action={`/api/admin/approve-payment`} method="POST">
      <input type="hidden" name="userId" value={userId} />
      <button type="submit" className="btn-primary text-xs py-2 px-4">
        Aprovar +30 dias
      </button>
    </form>
  );
}
