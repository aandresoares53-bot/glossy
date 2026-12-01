import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import BookingFlow from "./BookingFlow";
import { MapPin, Phone } from "lucide-react";

export default async function PublicBookingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await prisma.user.findUnique({
    where: { slug },
    select: {
      id: true, name: true, studioName: true, bio: true,
      address: true, phone: true, avatarUrl: true,
      subscriptionStatus: true, trialEndsAt: true, nextBillingDate: true,
    },
  });

  if (!user) notFound();

  const now = new Date();
  const isActive =
    user.subscriptionStatus === "TRIAL"
      ? user.trialEndsAt && now <= user.trialEndsAt
      : user.subscriptionStatus === "ACTIVE"
      ? !user.nextBillingDate || now <= user.nextBillingDate
      : false;

  const services = await prisma.service.findMany({
    where: { userId: user.id, active: true },
    orderBy: { name: "asc" },
  });

  const workingHours = await prisma.workingHours.findMany({
    where: { userId: user.id, isActive: true },
  });

  return (
    <div className="min-h-screen bg-[#FDF8F6]">
      {/* Header */}
      <div className="bg-white border-b border-[#F3E5E8]">
        <div className="max-w-2xl mx-auto px-4 py-8 text-center">
          <div className="w-20 h-20 rounded-full bg-[#F9EEF1] flex items-center justify-center mx-auto mb-4 overflow-hidden">
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              <span className="font-display text-2xl text-[#C97B8E]">
                {(user.studioName || user.name).charAt(0)}
              </span>
            )}
          </div>
          <h1 className="font-display text-2xl text-[#2D2A2B]">{user.studioName || user.name}</h1>
          {user.bio && <p className="text-[#9B8A8F] text-sm mt-2 max-w-sm mx-auto">{user.bio}</p>}
          <div className="flex flex-wrap justify-center gap-3 mt-4">
            {user.address && (
              <span className="flex items-center gap-1 text-xs text-[#9B8A8F]">
                <MapPin size={12} />
                {user.address}
              </span>
            )}
            {user.phone && (
              <a
                href={`https://wa.me/55${user.phone.replace(/\D/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-xs text-[#C97B8E] hover:underline"
              >
                <Phone size={12} />
                WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8">
        {!isActive ? (
          <div className="card-glossy p-8 text-center">
            <p className="text-[#9B8A8F]">Agenda temporariamente indisponível.</p>
          </div>
        ) : (
          <BookingFlow userId={user.id} services={services} workingHours={workingHours} nailDesignerPhone={user.phone || ""} nailDesignerName={user.studioName || user.name} />
        )}
      </div>
    </div>
  );
}
