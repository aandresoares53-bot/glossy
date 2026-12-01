import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function parseDateUTC(dateStr: string): Date {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const dates = await prisma.blockedDate.findMany({
    where: { userId: session.user.id },
    orderBy: { date: "asc" },
  });

  return NextResponse.json(dates);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { date, reason } = await req.json();
  if (!date) return NextResponse.json({ error: "Data obrigatória" }, { status: 400 });

  const dateUTC = parseDateUTC(date);
  const nextDay = new Date(dateUTC.getTime() + 86400000);

  // Upsert to avoid duplicates
  const existing = await prisma.blockedDate.findFirst({
    where: { userId: session.user.id, date: { gte: dateUTC, lt: nextDay } },
  });

  if (existing) {
    const updated = await prisma.blockedDate.update({
      where: { id: existing.id },
      data: { reason: reason || null },
    });
    return NextResponse.json(updated);
  }

  const blocked = await prisma.blockedDate.create({
    data: {
      userId: session.user.id,
      date: dateUTC,
      reason: reason || null,
    },
  });

  return NextResponse.json(blocked);
}

export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date");
  if (!date) return NextResponse.json({ error: "Data obrigatória" }, { status: 400 });

  const dateUTC = parseDateUTC(date);
  const nextDay = new Date(dateUTC.getTime() + 86400000);

  await prisma.blockedDate.deleteMany({
    where: {
      userId: session.user.id,
      date: { gte: dateUTC, lt: nextDay },
    },
  });

  return NextResponse.json({ success: true });
}
