import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const entries = await prisma.waitlist.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(entries);
}

export async function POST(req: NextRequest) {
  const { userId, serviceId, clientName, clientPhone, notes } = await req.json();
  if (!userId || !clientName || !clientPhone) return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  const entry = await prisma.waitlist.create({ data: { userId, serviceId, clientName, clientPhone, notes } });
  return NextResponse.json(entry);
}

export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await req.json();
  await prisma.waitlist.deleteMany({ where: { id, userId: session.user.id } });
  return NextResponse.json({ success: true });
}
