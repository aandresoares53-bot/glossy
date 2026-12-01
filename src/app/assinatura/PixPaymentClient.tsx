"use client";

import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Copy, Check, MessageCircle, CheckCircle } from "lucide-react";

export default function PixPaymentClient({
  pixPayload, txId, adminPhone,
}: {
  pixPayload: string;
  txId: string;
  adminPhone: string;
}) {
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(pixPayload);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  }

  async function handleConfirmPayment() {
    await fetch("/api/payments/confirm-request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ txId }),
    });
    setSubmitted(true);
  }

  const waMsg = encodeURIComponent(
    `Olá! Acabei de fazer o pagamento Pix da assinatura do Glossy.\n\nID da transação: ${txId}\nValor: R$ 39,90\n\nAguardo a liberação do acesso! 💅`
  );

  if (submitted) {
    return (
      <div className="card-glossy p-8 text-center">
        <CheckCircle size={40} className="text-green-500 mx-auto mb-4" />
        <h2 className="font-display text-xl text-[#2D2A2B] mb-2">Comprovante enviado!</h2>
        <p className="text-[#9B8A8F] text-sm">Assim que confirmarmos seu pagamento, seu acesso será liberado automaticamente.</p>
      </div>
    );
  }

  return (
    <div className="card-glossy p-6 space-y-5">
      <div className="text-center">
        <p className="font-semibold text-[#2D2A2B] text-lg mb-1">R$ 39,90</p>
        <p className="text-xs text-[#9B8A8F]">Assinatura mensal · Pix</p>
      </div>

      <div className="flex justify-center">
        <div className="p-3 bg-white rounded-2xl border border-[#F3E5E8]">
          <QRCodeSVG
            value={pixPayload}
            size={200}
            level="M"
            includeMargin={false}
          />
        </div>
      </div>

      <div>
        <p className="text-xs text-[#9B8A8F] mb-2 text-center">ou copie o código Pix:</p>
        <div className="flex gap-2">
          <div className="flex-1 bg-[#F7F0F2] rounded-xl px-3 py-2 text-xs text-[#2D2A2B] truncate border border-[#EDD8DC] font-mono">
            {pixPayload.slice(0, 40)}...
          </div>
          <button onClick={handleCopy} className="btn-primary py-2 px-3 text-sm flex items-center gap-1 shrink-0">
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? "Copiado" : "Copiar"}
          </button>
        </div>
      </div>

      <div className="border-t border-[#F3E5E8] pt-4 space-y-3">
        <button onClick={handleConfirmPayment}
          className="w-full btn-secondary flex items-center justify-center gap-2">
          <CheckCircle size={16} />
          Já fiz o pagamento Pix
        </button>

        <a href={`https://wa.me/55${adminPhone}?text=${waMsg}`} target="_blank" rel="noopener noreferrer"
          className="w-full btn-primary flex items-center justify-center gap-2">
          <MessageCircle size={16} />
          Enviar comprovante no WhatsApp
        </a>
      </div>

      <p className="text-xs text-center text-[#9B8A8F]">
        Chave Pix: +55 (11) 94643-7698 · Assinatura SaaS Nail
      </p>
    </div>
  );
}
