import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const VALID_STATUSES = new Set(["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"]);

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const { status } = await req.json();

  if (!status || !VALID_STATUSES.has(status)) {
    return NextResponse.json({ error: "Status inválido" }, { status: 400 });
  }

  const appointment = await prisma.appointment.updateMany({
    where: { id, userId: session.user.id },
    data: { status },
  });

  if (appointment.count === 0) {
    return NextResponse.json({ error: "Agendamento não encontrado" }, { status: 404 });
  }

  let reviewToken: string | null = null;
  if (status === "COMPLETED") {
    const { generateReviewToken } = await import("@/lib/review-token");
    reviewToken = generateReviewToken(id);
  }

  return NextResponse.json({ success: true, reviewToken });
}
