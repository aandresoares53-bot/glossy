import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { workingHours } = await req.json();
  const userId = session.user.id;

  const activeHours = workingHours.filter((wh: { isActive: boolean }) => wh.isActive);

  await prisma.$transaction([
    prisma.workingHours.deleteMany({ where: { userId } }),
    ...(activeHours.length > 0
      ? [prisma.workingHours.createMany({
          data: activeHours.map((wh: {
            dayOfWeek: number; startTime: string; endTime: string;
            lunchStart: string | null; lunchEnd: string | null;
          }) => ({
            userId,
            dayOfWeek: wh.dayOfWeek,
            startTime: wh.startTime,
            endTime: wh.endTime,
            lunchStart: wh.lunchStart || null,
            lunchEnd: wh.lunchEnd || null,
            isActive: true,
          })),
        })]
      : []),
  ]);

  return NextResponse.json({ success: true });
}
