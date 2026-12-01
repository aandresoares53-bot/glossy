export const dynamic = 'force-dynamic'

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import EstoqueClient from "./EstoqueClient";

export default async function EstoquePage() {
  const session = await auth();
  const userId = session!.user!.id!;
  const materials = await prisma.material.findMany({ where: { userId }, orderBy: { name: "asc" } });
  return <EstoqueClient initialMaterials={materials} />;
}
