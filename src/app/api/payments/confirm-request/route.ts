import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const { txId } = await req.json();

  if (!txId || typeof txId !== "string") {
    return NextResponse.json({ error: "Invalid txId" }, { status: 400 });
  }

  const result = await prisma.paymentRequest.updateMany({
    where: { txId, status: "PENDING" },
    data: { status: "AWAITING_CONFIRMATION" },
  });

  if (result.count === 0) {
    return NextResponse.json({ error: "Payment not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
