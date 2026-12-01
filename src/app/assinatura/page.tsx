export const dynamic = 'force-dynamic'

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import PixPaymentClient from "./PixPaymentClient";
import { generatePixPayload, generateTxId } from "@/lib/pix";

export default async function AssinaturaPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true, name: true, email: true, subscriptionStatus: true,
      trialEndsAt: true, nextBillingDate: true,
    },
  });

  if (!user) redirect("/login");

  const txId = generateTxId(user.id);
  const pixPayload = generatePixPayload({
    pixKey: "+5511946437698",
    amount: 39.90,
    merchantName: "Assinatura SaaS Nail",
    merchantCity: "SAO PAULO",
    txId,
  });

  // Save payment request
  await prisma.paymentRequest.upsert({
    where: { txId },
    create: { userId: user.id, amount: 39.90, txId, status: "PENDING" },
    update: {},
  });

  return (
    <div className="min-h-screen bg-[#FDF8F6] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <span className="font-display text-3xl text-[#C97B8E]">Glossy</span>
          <p className="text-[#9B8A8F] mt-2 text-sm">Renove sua assinatura</p>
        </div>

        <div className="card-glossy p-6 mb-4 text-center">
          <div className="inline-flex items-center gap-2 bg-red-50 text-red-600 text-sm px-4 py-2 rounded-full mb-4">
            Acesso suspenso
          </div>
          <p className="text-[#9B8A8F] text-sm">
            {user.subscriptionStatus === "TRIAL"
              ? "Seu período de teste gratuito terminou."
              : "Sua assinatura venceu."}
            {" "}Renove por apenas R$39,90/mês e continue usando o Glossy.
          </p>
        </div>

        <PixPaymentClient pixPayload={pixPayload} txId={txId} adminPhone="11946437698" />
      </div>
    </div>
  );
}
