import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateReviewToken } from "@/lib/review-token";

export async function GET(req: NextRequest) {
  const userId = req.nextUrl.searchParams.get("userId");
  if (!userId) return NextResponse.json([]);
  const reviews = await prisma.review.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 20,
    select: { id: true, clientName: true, rating: true, comment: true, createdAt: true },
  });
  return NextResponse.json(reviews);
}

export async function POST(req: NextRequest) {
  const { token, appointmentId, rating, comment } = await req.json();

  if (!token || !appointmentId || !rating || rating < 1 || rating > 5) {
    return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });
  }

  const expected = generateReviewToken(appointmentId);
  if (token !== expected) {
    return NextResponse.json({ error: "Token inválido" }, { status: 403 });
  }

  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    include: { review: true },
  });

  if (!appointment || appointment.status !== "COMPLETED") {
    return NextResponse.json({ error: "Agendamento não encontrado" }, { status: 404 });
  }

  if (appointment.review) {
    return NextResponse.json({ error: "Já avaliado" }, { status: 409 });
  }

  const review = await prisma.review.create({
    data: {
      userId: appointment.userId,
      appointmentId,
      clientName: appointment.clientName,
      rating,
      comment: comment?.trim() || null,
    },
  });

  return NextResponse.json(review);
}
