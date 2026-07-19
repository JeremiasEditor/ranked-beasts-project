"use client";

import { useState } from "react";
import { Bell, CheckCheck, Mail, MessageCircle, Monitor, Smartphone } from "lucide-react";
import { Badge, Card, EmptyState, PageHeader, cn } from "@/components/ui";
import { notifications as seed } from "@/lib/data";
import type { AppNotification } from "@/lib/types";

const CHANNEL_META: Record<AppNotification["channel"], { label: string; icon: React.ReactNode; cls: string }> = {
  discord: { label: "Discord", icon: <MessageCircle size={13} />, cls: "border-indigo-400/30 bg-indigo-400/10 text-indigo-300" },
  email: { label: "Email", icon: <Mail size={13} />, cls: "border-cyan-500/30 bg-cyan-500/10 text-cyan-300" },
  sistema: { label: "Sistema", icon: <Monitor size={13} />, cls: "border-primary/40 bg-primary/15 text-secondary" },
  push: { label: "Push", icon: <Smartphone size={13} />, cls: "border-success/30 bg-success/10 text-success" },
};

export default function NotificationsPage() {
  const [items, setItems] = useState(seed);
  const [filter, setFilter] = useState<AppNotification["channel"] | "todas">("todas");
  const unread = items.filter((n) => !n.read).length;
  const shown = items.filter((n) => (filter === "todas" ? true : n.channel === filter));

  return (
    <div>
      <PageHeader
        title="Notificações"
        subtitle={`${unread} não lida(s) — Discord, email, sistema e push em um só lugar`}
        action={
          <button
            onClick={() => setItems((xs) => xs.map((n) => ({ ...n, read: true })))}
            className="flex items-center gap-2 rounded-2xl border border-white/10 bg-surface px-4 py-2.5 text-sm font-semibold text-muted transition-colors hover:text-ink"
          >
            <CheckCheck size={16} /> Marcar todas como lidas
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap gap-1 rounded-2xl border border-white/5 bg-surface p-1 sm:w-fit">
        {(["todas", "discord", "email", "sistema", "push"] as const).map((c) => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={cn(
              "rounded-xl px-3 py-1.5 text-xs font-semibold capitalize transition-colors",
              filter === c ? "bg-primary text-white" : "text-muted hover:text-ink"
            )}
          >
            {c}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <Card>
          <EmptyState icon={<Bell size={28} />} title="Nada por aqui" description="Nenhuma notificação neste canal." />
        </Card>
      ) : (
        <div className="space-y-2.5">
          {shown.map((n) => {
            const meta = CHANNEL_META[n.channel];
            return (
              <Card
                key={n.id}
                className={cn("float-in flex items-start gap-3 !p-4 transition-colors", !n.read && "ring-glow")}
              >
                {!n.read && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-secondary" />}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className={cn("font-semibold", n.read && "text-muted")}>{n.title}</p>
                    <Badge className={meta.cls}>{meta.icon} {meta.label}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted">{n.body}</p>
                  <p className="mt-1 text-xs tabular-nums text-faint">
                    {n.date.slice(8, 10)}/{n.date.slice(5, 7)} às {n.date.slice(11, 16)}
                  </p>
                </div>
                {!n.read && (
                  <button
                    onClick={() => setItems((xs) => xs.map((x) => (x.id === n.id ? { ...x, read: true } : x)))}
                    className="shrink-0 rounded-xl border border-white/10 px-2.5 py-1 text-xs text-muted transition-colors hover:text-ink"
                  >
                    Lida
                  </button>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
