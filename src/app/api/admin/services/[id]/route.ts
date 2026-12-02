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
  const svc = await prisma.service.update({
    where: { id },
    data: {
      name: data.name ?? undefined,
      price: data.price !== undefined ? Number(data.price) : undefined,
      duration: data.duration !== undefined ? Number(data.duration) : undefined,
      active: data.active !== undefined ? Boolean(data.active) : undefined,
    },
  });
  return NextResponse.json(svc);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await checkAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  await prisma.service.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
