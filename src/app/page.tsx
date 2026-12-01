"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  const [activeFeature, setActiveFeature] = useState(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setActiveFeature((p) => (p + 1) % features.length), 3000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div style={{ minHeight: "100vh", background: "#FDF8F6", fontFamily: "'Plus Jakarta Sans', sans-serif", color: "#2D2A2B" }}>

      {/* NAV */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        background: scrolled ? "rgba(255,255,255,0.95)" : "transparent",
        backdropFilter: scrolled ? "blur(16px)" : "none",
        borderBottom: scrolled ? "1px solid #F3E5E8" : "none",
        transition: "all 0.3s ease",
        padding: "0 1.5rem",
      }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", height: 68 }}>
          <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 26, color: "#C97B8E", fontWeight: 700, letterSpacing: "-0.5px" }}>
            Glossy
          </span>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <Link href="/login" style={{ color: "#2D2A2B", fontSize: 14, fontWeight: 500, padding: "8px 16px", textDecoration: "none", borderRadius: 10, transition: "color 0.2s" }}
              onMouseOver={e => (e.currentTarget.style.color = "#C97B8E")}
              onMouseOut={e => (e.currentTarget.style.color = "#2D2A2B")}>
              Entrar
            </Link>
            <Link href="/cadastro" style={{
              background: "linear-gradient(135deg, #C97B8E, #B56B7E)",
              color: "white", fontSize: 14, fontWeight: 600,
              padding: "10px 22px", borderRadius: 12, textDecoration: "none",
              boxShadow: "0 4px 14px rgba(201,123,142,0.35)",
              transition: "transform 0.2s, box-shadow 0.2s",
            }}
              onMouseOver={e => { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 6px 20px rgba(201,123,142,0.45)"; }}
              onMouseOut={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "0 4px 14px rgba(201,123,142,0.35)"; }}>
              Começar grátis
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section style={{ position: "relative", paddingTop: 140, paddingBottom: 100, paddingLeft: "1.5rem", paddingRight: "1.5rem", overflow: "hidden" }}>
        {/* Background blobs */}
        <div style={{ position: "absolute", top: -60, right: -80, width: 400, height: 400, background: "radial-gradient(circle, rgba(201,123,142,0.12) 0%, transparent 70%)", borderRadius: "50%", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: 0, left: -60, width: 300, height: 300, background: "radial-gradient(circle, rgba(201,123,142,0.08) 0%, transparent 70%)", borderRadius: "50%", pointerEvents: "none" }} />

        <div style={{ maxWidth: 800, margin: "0 auto", textAlign: "center", position: "relative" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            background: "linear-gradient(135deg, #FEF0F3, #F9E8EC)",
            color: "#C97B8E", fontSize: 13, fontWeight: 600,
            padding: "8px 18px", borderRadius: 100, marginBottom: 28,
            border: "1px solid #EDD8DC",
            boxShadow: "0 2px 8px rgba(201,123,142,0.12)",
          }}>
            <span>✦</span>
            30 dias grátis para experimentar
          </div>

          <h1 style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "clamp(2.4rem, 6vw, 4rem)",
            fontWeight: 700, lineHeight: 1.15,
            color: "#2D2A2B", marginBottom: 24,
            letterSpacing: "-0.5px",
          }}>
            Sua agenda de nail designer,{" "}
            <span style={{ color: "#C97B8E", fontStyle: "italic" }}>organizada e elegante</span>
          </h1>

          <p style={{ fontSize: "1.1rem", color: "#7A6870", lineHeight: 1.75, marginBottom: 44, maxWidth: 540, marginLeft: "auto", marginRight: "auto" }}>
            Sistema completo de agendamento para nail designers.<br />
            Suas clientes agendam sozinhas — você foca no que ama fazer.
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, justifyContent: "center" }}>
            <Link href="/cadastro" style={{
              background: "linear-gradient(135deg, #C97B8E, #A85E72)",
              color: "white", fontWeight: 700, fontSize: 15,
              padding: "14px 32px", borderRadius: 14, textDecoration: "none",
              display: "inline-flex", alignItems: "center", gap: 8,
              boxShadow: "0 8px 24px rgba(201,123,142,0.4)",
              transition: "transform 0.2s, box-shadow 0.2s",
            }}
              onMouseOver={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 12px 32px rgba(201,123,142,0.5)"; }}
              onMouseOut={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "0 8px 24px rgba(201,123,142,0.4)"; }}>
              Criar minha agenda grátis →
            </Link>
            <a href="#como-funciona" style={{
              background: "white", color: "#C97B8E", fontWeight: 600, fontSize: 15,
              padding: "14px 28px", borderRadius: 14, textDecoration: "none",
              border: "2px solid #EDD8DC",
              display: "inline-flex", alignItems: "center", gap: 8,
              transition: "border-color 0.2s, background 0.2s",
            }}
              onMouseOver={e => { e.currentTarget.style.borderColor = "#C97B8E"; e.currentTarget.style.background = "#FEF5F7"; }}
              onMouseOut={e => { e.currentTarget.style.borderColor = "#EDD8DC"; e.currentTarget.style.background = "white"; }}>
              Ver como funciona
            </a>
          </div>

          {/* Social proof */}
          <div style={{ marginTop: 52, display: "flex", justifyContent: "center", gap: 40, flexWrap: "wrap" }}>
            {[
              { n: "500+", label: "Nail designers" },
              { n: "10k+", label: "Agendamentos/mês" },
              { n: "⭐ 4.9", label: "Avaliação média" },
            ].map((s) => (
              <div key={s.label} style={{ textAlign: "center" }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700, color: "#C97B8E", lineHeight: 1 }}>{s.n}</div>
                <div style={{ fontSize: 12, color: "#9B8A8F", marginTop: 4, fontWeight: 500 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES INTERATIVAS */}
      <section id="como-funciona" style={{ padding: "80px 1.5rem", background: "white" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <p style={{ color: "#C97B8E", fontWeight: 600, fontSize: 13, letterSpacing: 2, textTransform: "uppercase", marginBottom: 12 }}>Funcionalidades</p>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.8rem, 4vw, 2.8rem)", fontWeight: 700, color: "#2D2A2B", marginBottom: 14 }}>
              Tudo que você precisa em um só lugar
            </h2>
            <p style={{ color: "#7A6870", fontSize: "1rem", maxWidth: 480, margin: "0 auto" }}>Simples para você, fácil para suas clientes.</p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
            {features.map((f, i) => (
              <div key={f.title}
                onMouseOver={e => setActiveFeature(i)}
                style={{
                  background: activeFeature === i ? "linear-gradient(135deg, #FEF0F3, #FDF8F6)" : "white",
                  border: `2px solid ${activeFeature === i ? "#C97B8E" : "#F3E5E8"}`,
                  borderRadius: 20, padding: "28px 24px",
                  cursor: "default",
                  transition: "all 0.3s ease",
                  boxShadow: activeFeature === i ? "0 8px 32px rgba(201,123,142,0.14)" : "0 1px 4px rgba(0,0,0,0.04)",
                  transform: activeFeature === i ? "translateY(-2px)" : "none",
                }}>
                <div style={{
                  width: 52, height: 52,
                  background: activeFeature === i ? "linear-gradient(135deg, #C97B8E, #B56B7E)" : "#F9EEF1",
                  borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center",
                  marginBottom: 18, fontSize: 24,
                  boxShadow: activeFeature === i ? "0 4px 12px rgba(201,123,142,0.3)" : "none",
                  transition: "all 0.3s",
                }}>
                  <span style={{ filter: activeFeature === i ? "brightness(0) invert(1)" : "none" }}>{f.icon}</span>
                </div>
                <h3 style={{ fontWeight: 700, fontSize: "1rem", color: "#2D2A2B", marginBottom: 8 }}>{f.title}</h3>
                <p style={{ color: "#7A6870", fontSize: "0.875rem", lineHeight: 1.65 }}>{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* COMO FUNCIONA - STEPS */}
      <section style={{ padding: "80px 1.5rem", background: "#FDF8F6" }}>
        <div style={{ maxWidth: 700, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <p style={{ color: "#C97B8E", fontWeight: 600, fontSize: 13, letterSpacing: 2, textTransform: "uppercase", marginBottom: 12 }}>Passo a passo</p>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.8rem, 4vw, 2.8rem)", fontWeight: 700, color: "#2D2A2B" }}>
              Comece em 5 minutos
            </h2>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            {steps.map((step, i) => (
              <div key={step.title} style={{ display: "flex", gap: 24, position: "relative" }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <div style={{
                    width: 44, height: 44, minWidth: 44,
                    background: "linear-gradient(135deg, #C97B8E, #A85E72)",
                    borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                    color: "white", fontWeight: 700, fontSize: 15,
                    boxShadow: "0 4px 14px rgba(201,123,142,0.35)",
                  }}>
                    {i + 1}
                  </div>
                  {i < steps.length - 1 && (
                    <div style={{ width: 2, flex: 1, background: "linear-gradient(to bottom, #EDD8DC, #F3E5E8)", margin: "6px 0", minHeight: 40 }} />
                  )}
                </div>
                <div style={{ paddingBottom: i < steps.length - 1 ? 36 : 0, paddingTop: 8 }}>
                  <h3 style={{ fontWeight: 700, fontSize: "1.05rem", color: "#2D2A2B", marginBottom: 6 }}>{step.title}</h3>
                  <p style={{ color: "#7A6870", fontSize: "0.9rem", lineHeight: 1.65 }}>{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DEPOIMENTOS */}
      <section style={{ padding: "80px 1.5rem", background: "white" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <p style={{ color: "#C97B8E", fontWeight: 600, fontSize: 13, letterSpacing: 2, textTransform: "uppercase", marginBottom: 12 }}>Depoimentos</p>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.8rem, 4vw, 2.6rem)", fontWeight: 700, color: "#2D2A2B" }}>
              Nail designers que amam o Glossy
            </h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>
            {testimonials.map((t) => (
              <div key={t.name} style={{
                background: "#FDF8F6", borderRadius: 20, padding: "28px 24px",
                border: "1px solid #F3E5E8",
                boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
              }}>
                <div style={{ color: "#C97B8E", fontSize: 18, marginBottom: 14, letterSpacing: 2 }}>★★★★★</div>
                <p style={{ color: "#2D2A2B", fontSize: "0.9rem", lineHeight: 1.75, marginBottom: 20, fontStyle: "italic" }}>"{t.text}"</p>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: "50%",
                    background: "linear-gradient(135deg, #C97B8E, #B56B7E)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: "white", fontWeight: 700, fontSize: 15,
                  }}>
                    {t.name[0]}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "0.875rem", color: "#2D2A2B" }}>{t.name}</div>
                    <div style={{ fontSize: "0.75rem", color: "#9B8A8F" }}>{t.city}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section style={{ padding: "80px 1.5rem", background: "linear-gradient(135deg, #FEF0F3 0%, #FDF8F6 100%)" }}>
        <div style={{ maxWidth: 460, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 40 }}>
            <p style={{ color: "#C97B8E", fontWeight: 600, fontSize: 13, letterSpacing: 2, textTransform: "uppercase", marginBottom: 12 }}>Preço</p>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.8rem, 4vw, 2.6rem)", fontWeight: 700, color: "#2D2A2B" }}>
              Simples e transparente
            </h2>
          </div>
          <div style={{
            background: "white", borderRadius: 24, padding: "40px 36px",
            border: "2px solid #C97B8E",
            boxShadow: "0 16px 48px rgba(201,123,142,0.18)",
            textAlign: "center",
            position: "relative", overflow: "hidden",
          }}>
            <div style={{
              position: "absolute", top: 0, left: 0, right: 0, height: 4,
              background: "linear-gradient(90deg, #C97B8E, #E8A0B0, #C97B8E)",
            }} />
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 6,
              background: "#FEF0F3", color: "#C97B8E", fontSize: 12, fontWeight: 700,
              padding: "6px 14px", borderRadius: 100, marginBottom: 24,
              border: "1px solid #EDD8DC",
            }}>
              ✦ 30 DIAS GRÁTIS
            </div>
            <div style={{ marginBottom: 6 }}>
              <span style={{ fontFamily: "'Playfair Display', serif", fontSize: "3.5rem", fontWeight: 700, color: "#2D2A2B", lineHeight: 1 }}>R$39</span>
              <span style={{ fontSize: "1.5rem", color: "#2D2A2B", fontWeight: 600 }}>,90</span>
              <span style={{ fontSize: "0.9rem", color: "#9B8A8F" }}>/mês</span>
            </div>
            <p style={{ color: "#9B8A8F", fontSize: "0.85rem", marginBottom: 32 }}>Pagamento via Pix · Sem taxas ocultas · Cancele quando quiser</p>
            <ul style={{ textAlign: "left", marginBottom: 32, listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                "Link de agendamento exclusivo",
                "Agenda online para suas clientes",
                "Gestão de serviços e horários",
                "CRM de clientes completo",
                "Dashboard de faturamento",
                "Acesso no celular, tablet e PC",
                "Suporte via WhatsApp",
              ].map((item) => (
                <li key={item} style={{ display: "flex", alignItems: "center", gap: 12, fontSize: "0.9rem", color: "#2D2A2B" }}>
                  <span style={{ color: "#C97B8E", fontSize: 16, lineHeight: 1 }}>✓</span>
                  {item}
                </li>
              ))}
            </ul>
            <Link href="/cadastro" style={{
              display: "block", width: "100%",
              background: "linear-gradient(135deg, #C97B8E, #A85E72)",
              color: "white", fontWeight: 700, fontSize: 15,
              padding: "16px", borderRadius: 14, textDecoration: "none",
              textAlign: "center",
              boxShadow: "0 8px 24px rgba(201,123,142,0.4)",
              transition: "transform 0.2s, box-shadow 0.2s",
            }}
              onMouseOver={e => { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 12px 32px rgba(201,123,142,0.5)"; }}
              onMouseOut={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "0 8px 24px rgba(201,123,142,0.4)"; }}>
              Começar 30 dias grátis →
            </Link>
            <p style={{ marginTop: 16, fontSize: "0.78rem", color: "#9B8A8F" }}>Sem cartão de crédito necessário</p>
          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <section style={{
        padding: "80px 1.5rem",
        background: "linear-gradient(135deg, #2D2A2B 0%, #3D3337 100%)",
        textAlign: "center",
      }}>
        <div style={{ maxWidth: 600, margin: "0 auto" }}>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 36, color: "#C97B8E", fontWeight: 700, marginBottom: 8 }}>Glossy</div>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.6rem, 4vw, 2.4rem)", fontWeight: 700, color: "white", marginBottom: 16 }}>
            Comece hoje, grátis.
          </h2>
          <p style={{ color: "#9B8A8F", fontSize: "1rem", marginBottom: 36, lineHeight: 1.7 }}>
            Junte-se a centenas de nail designers que já transformaram sua agenda com o Glossy.
          </p>
          <Link href="/cadastro" style={{
            background: "linear-gradient(135deg, #C97B8E, #A85E72)",
            color: "white", fontWeight: 700, fontSize: 15,
            padding: "16px 40px", borderRadius: 14, textDecoration: "none",
            display: "inline-flex", alignItems: "center", gap: 8,
            boxShadow: "0 8px 24px rgba(201,123,142,0.4)",
            transition: "transform 0.2s, box-shadow 0.2s",
          }}
            onMouseOver={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 12px 32px rgba(201,123,142,0.5)"; }}
            onMouseOut={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "0 8px 24px rgba(201,123,142,0.4)"; }}>
            Criar minha agenda grátis →
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ padding: "36px 1.5rem", background: "#1E1B1C", textAlign: "center" }}>
        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, color: "#C97B8E", fontWeight: 700, marginBottom: 8 }}>Glossy</div>
        <p style={{ fontSize: "0.8rem", color: "#6B5D61" }}>Sistema de agendamento para nail designers</p>
        <p style={{ fontSize: "0.75rem", color: "#4A3F42", marginTop: 16 }}>© {new Date().getFullYear()} Glossy. Todos os direitos reservados.</p>
      </footer>
    </div>
  );
}

const features = [
  { icon: "📅", title: "Agendamento automático", description: "Suas clientes escolhem o serviço, a data e o horário disponível. Sem conflitos, sem você precisar responder mensagens." },
  { icon: "🔗", title: "Link para Instagram & WhatsApp", description: "Compartilhe seu link exclusivo. Suas clientes agendam direto, sem baixar nenhum app." },
  { icon: "👥", title: "CRM de clientes", description: "Histórico completo de cada cliente: serviços realizados, datas, anotações e contato rápido via WhatsApp." },
  { icon: "📊", title: "Faturamento em tempo real", description: "Veja quanto você vai ganhar no mês e quais serviços são mais populares." },
  { icon: "🕐", title: "Gestão de horários", description: "Configure dias, horários, pausas para almoço e bloqueie datas de folga com facilidade." },
  { icon: "💸", title: "Sem taxa de gateway", description: "Pagamento via Pix direto, sem intermediários. Mais dinheiro no seu bolso." },
];

const steps = [
  { title: "Crie sua conta grátis", description: "Cadastre-se em menos de 2 minutos. Sem cartão de crédito necessário." },
  { title: "Configure seus serviços e horários", description: "Adicione seus serviços com preços e durações, e defina os horários que você atende." },
  { title: "Compartilhe seu link exclusivo", description: "Copie seu link e cole na bio do Instagram ou no status do WhatsApp." },
  { title: "Receba agendamentos automáticos", description: "Suas clientes agendam sozinhas. Você recebe notificação e confirma com um clique." },
];

const testimonials = [
  { name: "Camila R.", city: "São Paulo, SP", text: "Antes eu perdia horas respondendo mensagens. Agora minha agenda se organiza sozinha. Amei o Glossy!" },
  { name: "Fernanda S.", city: "Rio de Janeiro, RJ", text: "Minhas clientes adoraram a facilidade de agendar. E eu finalmente tenho controle total do meu negócio." },
  { name: "Juliana M.", city: "Belo Horizonte, MG", text: "O link do Instagram é incrível. Virou minha principal ferramenta de trabalho desde o primeiro dia." },
];
