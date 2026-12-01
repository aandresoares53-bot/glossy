"use client";

import Link from "next/link";
import {
  Calendar,
  Users,
  Star,
  CheckCircle,
  Smartphone,
  TrendingUp,
  Heart,
  ArrowRight,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#FDF8F6]">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-[#F3E5E8] px-4 py-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <span className="font-display text-2xl text-[#C97B8E]">Glossy</span>
          <div className="flex gap-3">
            <Link href="/login" className="text-[#2D2A2B] text-sm font-medium hover:text-[#C97B8E] transition-colors px-4 py-2">
              Entrar
            </Link>
            <Link href="/cadastro" className="btn-primary text-sm py-2 px-5">
              Começar grátis
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-[#F9EEF1] text-[#C97B8E] text-sm font-medium px-4 py-2 rounded-full mb-6 border border-[#EDD8DC]">
            <Heart size={14} className="fill-current" />
            30 dias grátis para experimentar
          </div>
          <h1 className="font-display text-4xl md:text-6xl text-[#2D2A2B] leading-tight mb-6">
            Sua agenda de nail designer,{" "}
            <em className="text-[#C97B8E] not-italic">organizada e elegante</em>
          </h1>
          <p className="text-lg text-[#9B8A8F] mb-10 max-w-2xl mx-auto leading-relaxed">
            Sistema completo de agendamento online para nail designers. Suas clientes agendam sozinhas, você foca no que ama fazer.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/cadastro" className="btn-primary flex items-center justify-center gap-2 text-base">
              Criar minha agenda grátis
              <ArrowRight size={18} />
            </Link>
            <Link href="#como-funciona" className="btn-secondary flex items-center justify-center gap-2 text-base">
              Ver como funciona
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 px-4 bg-white border-y border-[#F3E5E8]">
        <div className="max-w-4xl mx-auto grid grid-cols-3 gap-6 text-center">
          {[
            { number: "500+", label: "Nail designers" },
            { number: "10k+", label: "Agendamentos/mês" },
            { number: "R$39,90", label: "Por mês apenas" },
          ].map((s) => (
            <div key={s.label}>
              <p className="font-display text-3xl md:text-4xl text-[#C97B8E] font-bold">{s.number}</p>
              <p className="text-sm text-[#9B8A8F] mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="como-funciona" className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="font-display text-3xl md:text-4xl text-[#2D2A2B] mb-4">
              Tudo que você precisa em um só lugar
            </h2>
            <p className="text-[#9B8A8F] text-lg">Simples para você, fácil para suas clientes.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {features.map((f) => (
              <div key={f.title} className="card-glossy p-6">
                <div className="w-12 h-12 bg-[#F9EEF1] rounded-2xl flex items-center justify-center mb-4">
                  <f.icon size={22} className="text-[#C97B8E]" />
                </div>
                <h3 className="font-semibold text-[#2D2A2B] text-lg mb-2">{f.title}</h3>
                <p className="text-[#9B8A8F] text-sm leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-display text-3xl md:text-4xl text-[#2D2A2B] text-center mb-14">
            Como funciona
          </h2>
          <div className="space-y-6">
            {steps.map((step, i) => (
              <div key={step.title} className="flex gap-6 items-start">
                <div className="w-10 h-10 bg-[#C97B8E] text-white rounded-full flex items-center justify-center font-bold text-sm shrink-0">
                  {i + 1}
                </div>
                <div>
                  <h3 className="font-semibold text-[#2D2A2B] text-lg">{step.title}</h3>
                  <p className="text-[#9B8A8F] mt-1">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 px-4">
        <div className="max-w-md mx-auto">
          <h2 className="font-display text-3xl text-[#2D2A2B] text-center mb-12">
            Preço simples e transparente
          </h2>
          <div className="card-glossy p-8 text-center border-2 border-[#C97B8E]">
            <div className="inline-flex items-center gap-2 bg-[#F9EEF1] text-[#C97B8E] text-xs font-semibold px-3 py-1 rounded-full mb-6">
              <Star size={12} className="fill-current" />
              30 DIAS GRÁTIS
            </div>
            <div className="mb-2">
              <span className="font-display text-5xl text-[#2D2A2B]">R$39</span>
              <span className="text-[#2D2A2B] text-xl">,90</span>
              <span className="text-[#9B8A8F] text-sm">/mês</span>
            </div>
            <p className="text-[#9B8A8F] text-sm mb-8">Pagamento via Pix · Sem taxas ocultas</p>
            <ul className="text-left space-y-3 mb-8">
              {[
                "Link de agendamento exclusivo",
                "Agenda online para suas clientes",
                "Gestão de serviços e horários",
                "CRM de clientes",
                "Dashboard de faturamento",
                "Acesso no celular, tablet e PC",
              ].map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm text-[#2D2A2B]">
                  <CheckCircle size={16} className="text-[#C97B8E] shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
            <Link href="/cadastro" className="btn-primary w-full flex items-center justify-center gap-2">
              Começar 30 dias grátis
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-4 border-t border-[#F3E5E8] text-center">
        <p className="font-display text-2xl text-[#C97B8E] mb-2">Glossy</p>
        <p className="text-sm text-[#9B8A8F]">Sistema de agendamento para nail designers</p>
        <p className="text-xs text-[#9B8A8F] mt-4">© {new Date().getFullYear()} Glossy. Todos os direitos reservados.</p>
      </footer>
    </div>
  );
}

const features = [
  {
    icon: Calendar,
    title: "Agendamento automático",
    description: "Suas clientes escolhem o serviço, a data e o horário disponível. Sem conflitos, sem você precisar responder mensagens.",
  },
  {
    icon: Smartphone,
    title: "Link para o Instagram",
    description: "Compartilhe seu link exclusivo no Instagram e WhatsApp. Suas clientes agendam direto, sem baixar nenhum app.",
  },
  {
    icon: Users,
    title: "CRM de clientes",
    description: "Histórico completo de cada cliente: serviços realizados, datas, anotações e contato rápido via WhatsApp.",
  },
  {
    icon: TrendingUp,
    title: "Faturamento em tempo real",
    description: "Veja quanto você vai ganhar no mês, quais serviços são mais populares e acompanhe seu crescimento.",
  },
  {
    icon: CheckCircle,
    title: "Gestão de horários",
    description: "Configure seus dias e horários de atendimento, pausas para almoço e bloqueie datas de folga.",
  },
  {
    icon: Star,
    title: "Sem mensalidade de gateway",
    description: "Pagamento via Pix direto, sem intermediários e sem taxas de gateway. Mais dinheiro no seu bolso.",
  },
];

const steps = [
  {
    title: "Crie sua conta grátis",
    description: "Cadastre-se em menos de 2 minutos. Sem cartão de crédito necessário.",
  },
  {
    title: "Configure seus serviços e horários",
    description: "Adicione seus serviços com preços e durações, e defina os horários que você atende.",
  },
  {
    title: "Compartilhe seu link",
    description: "Copie seu link exclusivo e cole na bio do Instagram ou no status do WhatsApp.",
  },
  {
    title: "Receba agendamentos",
    description: "Suas clientes agendam sozinhas. Você recebe a notificação e confirma com um clique.",
  },
];
