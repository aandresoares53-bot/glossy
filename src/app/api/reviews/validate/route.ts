import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateReviewToken } from "@/lib/review-token";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const token = searchParams.get("token");
  const appointmentId = searchParams.get("appointmentId");

  if (!token || !appointmentId) return NextResponse.json({ valid: false });

  const expected = generateReviewToken(appointmentId);
  if (token !== expected) return NextResponse.json({ valid: false });

  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    include: {
      service: true,
      user: { select: { name: true, studioName: true } },
      review: true,
    },
  });

  if (!appointment || appointment.status !== "COMPLETED") {
    return NextResponse.json({ valid: false });
  }

  return NextResponse.json({
    valid: true,
    alreadyReviewed: !!appointment.review,
    appointment: {
      id: appointment.id,
      clientName: appointment.clientName,
      serviceName: appointment.service.name,
      professionalName: appointment.user.studioName || appointment.user.name,
      date: appointment.date,
    },
  });
}
