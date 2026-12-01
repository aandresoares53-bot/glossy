"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { Calendar, Users, Scissors, Settings, LayoutDashboard, LogOut, Link as LinkIcon } from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Início", icon: LayoutDashboard },
  { href: "/agenda", label: "Agenda", icon: Calendar },
  { href: "/servicos", label: "Serviços", icon: Scissors },
  { href: "/clientes", label: "Clientes", icon: Users },
  { href: "/configuracoes", label: "Configurações", icon: Settings },
];

export default function DashboardNav({ user }: { user: { name?: string | null; email?: string | null } }) {
  const pathname = usePathname();

  return (
    <>
      {/* Sidebar desktop */}
      <aside className="hidden md:flex fixed left-0 top-0 bottom-0 w-64 bg-white border-r border-[#F3E5E8] flex-col z-40">
        <div className="p-6 border-b border-[#F3E5E8]">
          <span className="font-display text-2xl text-[#C97B8E]">Glossy</span>
          <p className="text-xs text-[#9B8A8F] mt-1 truncate">{user.name}</p>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? "bg-[#F9EEF1] text-[#C97B8E]"
                    : "text-[#9B8A8F] hover:bg-[#FDF8F6] hover:text-[#2D2A2B]"
                }`}
              >
                <item.icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#F3E5E8]">
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-[#9B8A8F] hover:bg-[#FDF8F6] hover:text-[#2D2A2B] w-full transition-all"
          >
            <LogOut size={18} />
            Sair
          </button>
        </div>
      </aside>

      {/* Top bar mobile */}
      <header className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-[#F3E5E8] flex items-center justify-between px-4 z-40">
        <span className="font-display text-xl text-[#C97B8E]">Glossy</span>
        <button onClick={() => signOut({ callbackUrl: "/" })} className="text-[#9B8A8F]">
          <LogOut size={20} />
        </button>
      </header>

      {/* Bottom nav mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-[#F3E5E8] flex z-40">
        {navItems.map((item) => {
          const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex-1 flex flex-col items-center py-3 gap-1 text-xs font-medium transition-colors ${
                active ? "text-[#C97B8E]" : "text-[#9B8A8F]"
              }`}
            >
              <item.icon size={20} />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
