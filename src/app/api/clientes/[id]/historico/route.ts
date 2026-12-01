import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const appointments = await prisma.appointment.findMany({
    where: { clientId: id, userId: session.user.id },
    include: { service: { select: { name: true } } },
    orderBy: { date: "desc" },
  });

  return NextResponse.json(appointments);
}
