import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const { txId } = await req.json();

  await prisma.paymentRequest.updateMany({
    where: { txId },
    data: { status: "AWAITING_CONFIRMATION" },
  });

  return NextResponse.json({ success: true });
}
