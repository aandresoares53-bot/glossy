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

  // Fetch before update to check first payment and referral
  const userBefore = await prisma.user.findUnique({
    where: { id: userId },
    select: { lastPaymentDate: true, referredById: true },
  });
  const isFirstPayment = !userBefore?.lastPaymentDate;

  const now = new Date();
  const nextBillingDate = addDays(now, 30);

  await prisma.user.update({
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

  // Reward referrer with +15 days on first payment
  if (isFirstPayment && userBefore?.referredById) {
    const referrer = await prisma.user.findUnique({
      where: { id: userBefore.referredById },
      select: { subscriptionStatus: true, trialEndsAt: true, nextBillingDate: true },
    });
    if (referrer) {
      const baseDate =
        referrer.subscriptionStatus === "ACTIVE" && referrer.nextBillingDate
          ? new Date(referrer.nextBillingDate)
          : referrer.trialEndsAt
          ? new Date(referrer.trialEndsAt)
          : new Date();
      baseDate.setDate(baseDate.getDate() + 15);
      await prisma.user.update({
        where: { id: userBefore.referredById },
        data:
          referrer.subscriptionStatus === "ACTIVE"
            ? { nextBillingDate: baseDate }
            : { trialEndsAt: baseDate },
      });
    }
  }

  return NextResponse.json({ success: true, nextBillingDate });
}
