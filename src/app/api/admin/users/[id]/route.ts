import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function checkAdmin() {
  const session = await auth();
  return session?.user?.email === process.env.ADMIN_EMAIL ? session : null;
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await checkAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const data = await req.json();
  const user = await prisma.user.update({
    where: { id },
    data: {
      name: data.name ?? undefined,
      email: data.email ?? undefined,
      studioName: data.studioName ?? undefined,
      phone: data.phone ?? undefined,
      pixKey: data.pixKey ?? undefined,
      slug: data.slug ?? undefined,
      subscriptionStatus: data.subscriptionStatus ?? undefined,
      trialEndsAt: data.trialEndsAt ? new Date(data.trialEndsAt) : undefined,
      nextBillingDate: data.nextBillingDate ? new Date(data.nextBillingDate) : undefined,
    },
    select: { id: true, name: true, email: true, studioName: true, phone: true, pixKey: true, slug: true, subscriptionStatus: true, trialEndsAt: true, nextBillingDate: true },
  });
  return NextResponse.json(user);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await checkAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  await prisma.user.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
