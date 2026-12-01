import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { name, phone, notes } = await req.json();
  if (!name || !phone) return NextResponse.json({ error: "Nome e telefone são obrigatórios" }, { status: 400 });

  const existing = await prisma.client.findFirst({ where: { userId: session.user.id, phone } });
  if (existing) return NextResponse.json({ error: "Já existe uma cliente com esse telefone" }, { status: 409 });

  const client = await prisma.client.create({ data: { userId: session.user.id, name, phone, notes: notes || null } });
  return NextResponse.json(client);
}
