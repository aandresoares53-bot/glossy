import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const data = await req.json();
  const user = await prisma.user.update({
    where: { id: session.user.id },
    data: {
      name: data.name,
      studioName: data.studioName,
      phone: data.phone,
      bio: data.bio,
      address: data.address,
    },
  });

  return NextResponse.json(user);
}
