import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const items = await prisma.serviceMaterial.findMany({
    where: { serviceId: id, service: { userId: session.user.id } },
    include: { material: true },
  });
  return NextResponse.json(items);
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const { materialId, quantity } = await req.json();
  const service = await prisma.service.findFirst({ where: { id, userId: session.user.id } });
  if (!service) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const item = await prisma.serviceMaterial.upsert({
    where: { serviceId_materialId: { serviceId: id, materialId } },
    create: { serviceId: id, materialId, quantity: quantity ?? 1 },
    update: { quantity: quantity ?? 1 },
    include: { material: true },
  });
  return NextResponse.json(item);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const { materialId } = await req.json();
  await prisma.serviceMaterial.deleteMany({
    where: { serviceId: id, materialId, service: { userId: session.user.id } },
  });
  return NextResponse.json({ success: true });
}
