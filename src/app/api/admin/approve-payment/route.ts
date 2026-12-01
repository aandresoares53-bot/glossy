import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { addDays } from "@/lib/utils";

export async function POST(req: NextRequest) {
  const session = await auth();

  if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { userId } = await req.json();

  const now = new Date();
  const nextBillingDate = addDays(now, 30);

  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      subscriptionStatus: "ACTIVE",
      lastPaymentDate: now,
      nextBillingDate,
    },
  });

  // Mark all pending payment requests as confirmed
  await prisma.paymentRequest.updateMany({
    where: { userId, status: { in: ["PENDING", "AWAITING_CONFIRMATION"] } },
    data: { status: "CONFIRMED", confirmedAt: now },
  });

  return NextResponse.json({ success: true, nextBillingDate });
}
