export const dynamic = 'force-dynamic'

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ClientesClient from "./ClientesClient";

export default async function ClientesPage() {
  const session = await auth();
  const userId = session!.user!.id!;

  const clients = await prisma.client.findMany({
    where: { userId },
    include: {
      _count: { select: { appointments: { where: { status: "COMPLETED" } } } },
      appointments: {
        where: { status: { not: "CANCELLED" } },
        orderBy: { date: "desc" },
        take: 1,
        include: { service: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return <ClientesClient clients={clients} />;
}
