import { prisma } from "./prisma";
import { SubscriptionStatus } from "@prisma/client";

export async function checkSubscription(userId: string): Promise<{
  isActive: boolean;
  status: SubscriptionStatus;
  daysLeft?: number;
  trialEndsAt?: Date | null;
  nextBillingDate?: Date | null;
}> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      subscriptionStatus: true,
      trialEndsAt: true,
      nextBillingDate: true,
    },
  });

  if (!user) return { isActive: false, status: SubscriptionStatus.BLOCKED };

  const now = new Date();

  if (user.subscriptionStatus === SubscriptionStatus.TRIAL) {
    if (!user.trialEndsAt || now > user.trialEndsAt) {
      await prisma.user.update({
        where: { id: userId },
        data: { subscriptionStatus: SubscriptionStatus.BLOCKED },
      });
      return { isActive: false, status: SubscriptionStatus.BLOCKED };
    }
    const msLeft = user.trialEndsAt.getTime() - now.getTime();
    const daysLeft = Math.ceil(msLeft / (1000 * 60 * 60 * 24));
    return {
      isActive: true,
      status: SubscriptionStatus.TRIAL,
      daysLeft,
      trialEndsAt: user.trialEndsAt,
    };
  }

  if (user.subscriptionStatus === SubscriptionStatus.ACTIVE) {
    if (user.nextBillingDate && now > user.nextBillingDate) {
      await prisma.user.update({
        where: { id: userId },
        data: { subscriptionStatus: SubscriptionStatus.BLOCKED },
      });
      return { isActive: false, status: SubscriptionStatus.BLOCKED };
    }
    return {
      isActive: true,
      status: SubscriptionStatus.ACTIVE,
      nextBillingDate: user.nextBillingDate,
    };
  }

  return { isActive: false, status: SubscriptionStatus.BLOCKED };
}
