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
    <div style={{ minHeight: "100vh", background: "#FDF8F6", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      {sub.status === "TRIAL" && sub.daysLeft !== undefined && (
        <TrialBanner daysLeft={sub.daysLeft} />
      )}
      <DashboardNav user={session.user} />
      <main style={{ paddingTop: 60 }} className="dashboard-main">
        <div style={{ maxWidth: 1000, margin: "0 auto", padding: "28px 20px 100px" }}>
          {children}
        </div>
      </main>
      <style>{`
        @media (min-width: 768px) {
          .dashboard-main { padding-top: 0 !important; padding-left: 240px; }
        }
      `}</style>
    </div>
  );
}
