"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BarChart3,
  Bell,
  BrainCircuit,
  CalendarDays,
  History,
  LayoutDashboard,
  ScrollText,
  LineChart,
  Menu,
  Search,
  Settings,
  Shield,
  Swords,
  Trophy,
  Users,
  X,
} from "lucide-react";
import { notifications } from "@/lib/data";
import { cn } from "./ui";

const NAV = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/jogadores", label: "Jogadores", icon: Users },
  { href: "/claes", label: "Clãs", icon: Shield },
  { href: "/temporadas", label: "Temporadas", icon: Trophy },
  { href: "/regras", label: "Regras", icon: ScrollText },
  { href: "/clan-battles", label: "Clan Battles", icon: Swords },
  { href: "/torneios", label: "Torneios", icon: Trophy },
  { href: "/historico", label: "Histórico", icon: History },
  { href: "/estatisticas", label: "Estatísticas", icon: BarChart3 },
  { href: "/ia", label: "IA de Escalação", icon: BrainCircuit, highlight: true },
  { href: "/analytics", label: "Analytics", icon: LineChart },
  { href: "/calendario", label: "Calendário", icon: CalendarDays },
  { href: "/notificacoes", label: "Notificações", icon: Bell },
  { href: "/configuracoes", label: "Configurações", icon: Settings },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const unread = notifications.filter((n) => !n.read).length;

  const nav = (
    <nav className="flex flex-col gap-1 px-3">
      {NAV.map((item) => {
        const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={cn(
              "group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-all",
              active
                ? "bg-primary/15 text-ink shadow-[inset_0_0_0_1px_rgba(168,85,247,0.3)]"
                : "text-muted hover:bg-white/5 hover:text-ink",
              item.highlight && !active && "text-secondary"
            )}
          >
            <Icon size={17} className={cn(active ? "text-secondary" : "text-faint group-hover:text-secondary", "transition-colors")} />
            <span className="flex-1">{item.label}</span>
            {item.href === "/notificacoes" && unread > 0 && (
              <span className="rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-white">{unread}</span>
            )}
            {item.highlight && (
              <span className="rounded-md bg-secondary/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-secondary">IA</span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen">
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-white/5 bg-surface/60 backdrop-blur-xl lg:flex">
        <BrandMark />
        <div className="flex-1 overflow-y-auto py-2">{nav}</div>
        <div className="border-t border-white/5 p-4 text-xs text-faint">
          <p className="font-semibold text-muted">Ranked Beasts</p>
          <p className="mt-0.5">Coliseu Manager</p>
        </div>
      </aside>

      {/* Drawer mobile */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-64 flex-col border-r border-white/5 bg-surface">
            <div className="flex items-center justify-between pr-3">
              <BrandMark />
              <button onClick={() => setOpen(false)} className="rounded-xl p-2 text-muted hover:bg-white/5" aria-label="Fechar menu">
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-2">{nav}</div>
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-60">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-white/5 bg-bg/70 px-4 backdrop-blur-xl md:px-6">
          <button onClick={() => setOpen(true)} className="rounded-xl p-2 text-muted hover:bg-white/5 lg:hidden" aria-label="Abrir menu">
            <Menu size={18} />
          </button>
          <div className="hidden flex-1 items-center gap-2 rounded-2xl border border-white/5 bg-surface/80 px-3 py-1.5 text-sm text-faint sm:flex sm:max-w-xs">
            <Search size={14} />
            <input
              placeholder="Buscar jogador, clã, CB…"
              className="w-full bg-transparent text-ink placeholder:text-faint focus:outline-none"
            />
          </div>
          <div className="flex-1 sm:hidden" />
          <Link href="/notificacoes" className="relative rounded-xl p-2 text-muted hover:bg-white/5" aria-label="Notificações">
            <Bell size={17} />
            {unread > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary ring-2 ring-bg" />}
          </Link>
          <div className="flex items-center gap-2 rounded-2xl border border-white/5 bg-surface/80 py-1 pl-1 pr-3">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary text-xs font-bold">RB</div>
            <div className="hidden text-xs md:block">
              <p className="font-semibold leading-tight">Líder</p>
              <p className="text-faint leading-tight">Ranked Beasts</p>
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 md:px-6">{children}</main>
      </div>
    </div>
  );
}

function BrandMark() {
  return (
    <Link href="/" className="flex items-center gap-3 px-5 py-5">
      <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-lg shadow-lg shadow-primary/30">
        🐺
      </div>
      <div>
        <p className="text-sm font-extrabold uppercase tracking-widest">
          Ranked <span className="text-gradient">Beasts</span>
        </p>
        <p className="text-[10px] font-medium uppercase tracking-widest text-faint">Coliseu Manager</p>
      </div>
    </Link>
  );
}
