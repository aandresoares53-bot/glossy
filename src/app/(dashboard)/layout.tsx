import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { checkSubscription } from "@/lib/subscription";
import DashboardNav from "@/components/shared/DashboardNav";
import TrialBanner from "@/components/shared/TrialBanner";
import PushSetup from "@/components/shared/PushSetup";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const sub = await checkSubscription(session.user.id!);

  if (!sub.isActive && session.user.email !== process.env.ADMIN_EMAIL) {
    redirect("/assinatura");
  }

  return (
    <div style={{ minHeight: "100vh", background: "#FDF8F6", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <DashboardNav user={session.user} />
      <div className="dashboard-main" style={{ paddingTop: 60 }}>
        {sub.status === "TRIAL" && sub.daysLeft !== undefined && (
          <TrialBanner daysLeft={sub.daysLeft} />
        )}
        <main>
          <div style={{ maxWidth: 1000, margin: "0 auto", padding: "24px 20px 100px" }}>
            {children}
          </div>
        </main>
      </div>
      <PushSetup />
      <style>{`
        @media (min-width: 768px) {
          .dashboard-main { padding-top: 0 !important; padding-left: 240px; }
        }
      `}</style>
    </div>
  );
}
