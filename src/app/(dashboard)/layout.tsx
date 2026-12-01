import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { checkSubscription } from "@/lib/subscription";
import DashboardNav from "@/components/shared/DashboardNav";
import TrialBanner from "@/components/shared/TrialBanner";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const sub = await checkSubscription(session.user.id!);

  if (!sub.isActive && session.user.email !== process.env.ADMIN_EMAIL) {
    redirect("/assinatura");
  }

  return (
    <div className="min-h-screen bg-[#FDF8F6]">
      {sub.status === "TRIAL" && sub.daysLeft !== undefined && (
        <TrialBanner daysLeft={sub.daysLeft} />
      )}
      <DashboardNav user={session.user} />
      <main className="pt-16 pb-24 md:pb-8 md:pl-64">
        <div className="max-w-5xl mx-auto px-4 py-6">{children}</div>
      </main>
    </div>
  );
}
