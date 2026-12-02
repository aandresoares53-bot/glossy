import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { generateSlug, addDays } from "@/lib/utils";

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, studioName, phone, ref } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Campos obrigatórios faltando." }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: "Senha deve ter pelo menos 6 caracteres." }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "E-mail já cadastrado." }, { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const baseSlug = generateSlug(studioName || name);

    // Ensure unique slug
    let slug = baseSlug;
    let counter = 1;
    while (await prisma.user.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter++}`;
    }

    // Resolve referrer by slug
    let referredById: string | undefined;
    if (ref && typeof ref === "string") {
      const referrer = await prisma.user.findUnique({ where: { slug: ref }, select: { id: true } });
      if (referrer) referredById = referrer.id;
    }

    const now = new Date();
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        studioName: studioName || name,
        phone,
        slug,
        trialEndsAt: addDays(now, 30),
        subscriptionStatus: "TRIAL",
        ...(referredById ? { referredById } : {}),
      },
    });

    // Create default working hours (Mon-Sat, 9am-6pm)
    const defaultDays = [1, 2, 3, 4, 5, 6];
    await prisma.workingHours.createMany({
      data: defaultDays.map((day) => ({
        userId: user.id,
        dayOfWeek: day,
        startTime: "09:00",
        endTime: "18:00",
        lunchStart: "12:00",
        lunchEnd: "13:00",
        isActive: true,
      })),
    });

    return NextResponse.json({ success: true, userId: user.id });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erro interno do servidor." }, { status: 500 });
  }
}
