"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

const navItems = [
  { href: "/dashboard", label: "Início", emoji: "🏠" },
  { href: "/agenda", label: "Agenda", emoji: "📅" },
  { href: "/servicos", label: "Serviços", emoji: "✂️" },
  { href: "/clientes", label: "Clientes", emoji: "👥" },
  { href: "/estoque", label: "Estoque", emoji: "📦" },
  { href: "/financeiro", label: "Financeiro", emoji: "💰" },
  { href: "/relatorios", label: "Relatórios", emoji: "📊" },
  { href: "/lista-espera", label: "Espera", emoji: "⏳" },
  { href: "/configuracoes", label: "Config.", emoji: "⚙️" },
];

export default function DashboardNav({ user }: { user: { name?: string | null; email?: string | null } }) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    pathname === href || (href !== "/dashboard" && pathname.startsWith(href));

  return (
    <>
      {/* ─── SIDEBAR DESKTOP ─── */}
      <aside style={{
        display: "none",
        position: "fixed", left: 0, top: 0, bottom: 0, width: 240,
        background: "white",
        borderRight: "1px solid #F0E0E5",
        flexDirection: "column",
        zIndex: 40,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
      }} className="sidebar-desktop">
        {/* Logo */}
        <div style={{
          padding: "24px 20px 20px",
          borderBottom: "1px solid #F0E0E5",
        }}>
          <div style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 26, fontWeight: 700,
            color: "#C97B8E", letterSpacing: "-0.5px",
            lineHeight: 1,
          }}>
            Glossy
          </div>
          <div style={{
            marginTop: 8, display: "flex", alignItems: "center", gap: 8,
          }}>
            <div style={{
              width: 28, height: 28, borderRadius: "50%",
              background: "linear-gradient(135deg, #C97B8E, #A85E72)",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "white", fontSize: 11, fontWeight: 700, flexShrink: 0,
            }}>
              {(user.name || "U")[0].toUpperCase()}
            </div>
            <span style={{ fontSize: 12, color: "#7A6870", fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {user.name}
            </span>
          </div>
        </div>

        {/* Nav items */}
        <nav style={{ flex: 1, padding: "16px 12px", display: "flex", flexDirection: "column", gap: 4 }}>
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "11px 14px", borderRadius: 12,
                  fontSize: 13.5, fontWeight: active ? 600 : 500,
                  textDecoration: "none",
                  background: active ? "linear-gradient(135deg, #FEF0F3, #F9E8EC)" : "transparent",
                  color: active ? "#C97B8E" : "#7A6870",
                  border: active ? "1px solid #EDD8DC" : "1px solid transparent",
                  transition: "all 0.15s ease",
                  boxShadow: active ? "0 2px 8px rgba(201,123,142,0.1)" : "none",
                }}
                onMouseOver={e => { if (!active) { e.currentTarget.style.background = "#FBF5F7"; e.currentTarget.style.color = "#2D2A2B"; }}}
                onMouseOut={e => { if (!active) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#7A6870"; }}}
              >
                <span style={{ fontSize: 16, lineHeight: 1 }}>{item.emoji}</span>
                {item.label}
                {active && (
                  <div style={{
                    marginLeft: "auto", width: 6, height: 6, borderRadius: "50%",
                    background: "#C97B8E",
                  }} />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div style={{ padding: "12px", borderTop: "1px solid #F0E0E5" }}>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            style={{
              display: "flex", alignItems: "center", gap: 12,
              padding: "11px 14px", borderRadius: 12, width: "100%",
              fontSize: 13.5, fontWeight: 500,
              background: "none", border: "none", cursor: "pointer",
              color: "#9B8A8F", fontFamily: "inherit",
              transition: "all 0.15s",
            }}
            onMouseOver={e => { e.currentTarget.style.background = "#FBF5F7"; e.currentTarget.style.color = "#C97B8E"; }}
            onMouseOut={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.color = "#9B8A8F"; }}
          >
            <span style={{ fontSize: 16 }}>🚪</span>
            Sair
          </button>
        </div>
      </aside>

      {/* ─── TOP BAR MOBILE ─── */}
      <header style={{
        position: "fixed", top: 0, left: 0, right: 0, height: 60,
        background: "white", borderBottom: "1px solid #F0E0E5",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 16px", zIndex: 40,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
      }} className="mobile-header">
        <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, color: "#C97B8E", fontWeight: 700 }}>
          Glossy
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: "50%",
            background: "linear-gradient(135deg, #C97B8E, #A85E72)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "white", fontSize: 13, fontWeight: 700,
          }}>
            {(user.name || "U")[0].toUpperCase()}
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            style={{ background: "none", border: "none", cursor: "pointer", color: "#9B8A8F", fontSize: 20, padding: 4 }}
          >
            🚪
          </button>
        </div>
      </header>

      {/* ─── BOTTOM NAV MOBILE ─── */}
      <nav style={{
        position: "fixed", bottom: 0, left: 0, right: 0,
        background: "white", borderTop: "1px solid #F0E0E5",
        display: "flex", zIndex: 40,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
      }} className="mobile-bottom-nav">
        {navItems.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                flex: 1, display: "flex", flexDirection: "column",
                alignItems: "center", justifyContent: "center",
                padding: "8px 4px", gap: 3, textDecoration: "none",
                color: active ? "#C97B8E" : "#9B8A8F",
                fontSize: 10, fontWeight: active ? 600 : 400,
                transition: "color 0.15s",
                borderTop: active ? "2px solid #C97B8E" : "2px solid transparent",
              }}
            >
              <span style={{ fontSize: 20 }}>{item.emoji}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <style>{`
        @media (min-width: 768px) {
          .sidebar-desktop { display: flex !important; }
          .mobile-header { display: none !important; }
          .mobile-bottom-nav { display: none !important; }
        }
      `}</style>
    </>
  );
}
