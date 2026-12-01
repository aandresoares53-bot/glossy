import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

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

  const blocked = await prisma.blockedDate.create({
    data: {
      userId: session.user.id,
      date: new Date(date),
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

  await prisma.blockedDate.deleteMany({
    where: {
      userId: session.user.id,
      date: new Date(date),
    },
  });

  return NextResponse.json({ success: true });
}
