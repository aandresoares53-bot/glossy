import Link from "next/link";
import { Clock } from "lucide-react";

export default function TrialBanner({ daysLeft }: { daysLeft: number }) {
  return (
    <div className="bg-[#F9EEF1] border-b border-[#EDD8DC] px-4 py-2 text-center text-sm text-[#C97B8E] flex items-center justify-center gap-2">
      <Clock size={14} />
      <span>
        Seu período de teste termina em <strong>{daysLeft} dia{daysLeft !== 1 ? "s" : ""}</strong>.{" "}
        <Link href="/assinatura" className="underline font-semibold hover:text-[#B56B7E]">
          Assinar agora por R$39,90/mês
        </Link>
      </span>
    </div>
  );
}
