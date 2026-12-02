import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const { name, phone, notes } = await req.json();
  if (!name || !phone) return NextResponse.json({ error: "Nome e telefone são obrigatórios" }, { status: 400 });

  const updated = await prisma.client.updateMany({
    where: { id, userId: session.user.id },
    data: { name, phone, notes: notes || null },
  });
  if (updated.count === 0) return NextResponse.json({ error: "Cliente não encontrada" }, { status: 404 });
  return NextResponse.json({ success: true });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const deleted = await prisma.client.deleteMany({ where: { id, userId: session.user.id } });
  if (deleted.count === 0) return NextResponse.json({ error: "Cliente não encontrada" }, { status: 404 });
  return NextResponse.json({ success: true });
}
