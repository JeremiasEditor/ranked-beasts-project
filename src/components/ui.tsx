import type { ReactNode } from "react";
import type { Availability, Player } from "@/lib/types";
import { AVAILABILITY_META, ROLE_META } from "@/lib/stats";

export function cn(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

export function Card({ children, className, glow }: { children: ReactNode; className?: string; glow?: boolean }) {
  return (
    <div className={cn("glass p-5", glow && "ring-glow", className)}>{children}</div>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="text-sm font-semibold uppercase tracking-widest text-muted">{children}</h2>
      {action}
    </div>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="float-in mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium", className)}>
      {children}
    </span>
  );
}

export function RoleBadge({ role }: { role: Player["role"] }) {
  const meta = ROLE_META[role];
  return <Badge className={meta.cls}>{meta.label}</Badge>;
}

export function AvailabilityBadge({ value }: { value: Availability }) {
  const meta = AVAILABILITY_META[value];
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium", meta.color)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} />
      {meta.label}
    </span>
  );
}

export function Avatar({ player, size = 36 }: { player: Player; size?: number }) {
  const initials = player.nickname.slice(0, 2).toUpperCase();
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full font-bold text-white"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.36,
        background: `linear-gradient(135deg, ${player.avatarColor}, ${player.avatarColor}66)`,
        boxShadow: `0 0 0 2px #18181b, 0 0 0 3px ${player.avatarColor}55`,
      }}
      aria-label={player.nickname}
    >
      {initials}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: ReactNode;
  tone?: "default" | "success" | "danger" | "warning" | "primary";
}) {
  const tones = {
    default: "text-ink",
    success: "text-success",
    danger: "text-danger",
    warning: "text-warning",
    primary: "text-secondary",
  } as const;
  return (
    <div className="glass float-in p-4 transition-transform duration-200 hover:-translate-y-0.5">
      <div className="flex items-start justify-between">
        <p className="text-xs font-medium uppercase tracking-wider text-muted">{label}</p>
        {icon && <span className="text-secondary/80">{icon}</span>}
      </div>
      <p className={cn("mt-2 text-2xl font-bold tabular-nums", tones[tone])}>{value}</p>
      {hint && <p className="mt-1 text-xs text-faint">{hint}</p>}
    </div>
  );
}

export function ProgressBar({ value, max = 100, tone = "primary" }: { value: number; max?: number; tone?: "primary" | "success" | "danger" | "warning" }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const colors = { primary: "bg-primary", success: "bg-success", danger: "bg-danger", warning: "bg-warning" } as const;
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-card">
      <div className={cn("h-full rounded-full transition-all duration-500", colors[tone])} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function EmptyState({ icon, title, description, action }: { icon?: ReactNode; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-brand border border-dashed border-edge/60 px-6 py-12 text-center">
      {icon && <div className="text-3xl text-faint">{icon}</div>}
      <p className="font-semibold text-muted">{title}</p>
      {description && <p className="max-w-sm text-sm text-faint">{description}</p>}
      {action}
    </div>
  );
}

export function Tip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span className="group relative inline-flex cursor-help">
      {children}
      <span className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 hidden w-max max-w-56 -translate-x-1/2 rounded-xl border border-edge/60 bg-card px-3 py-1.5 text-xs text-ink shadow-xl group-hover:block">
        {label}
      </span>
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton", className)} aria-hidden />;
}

export function WeaponTag({ name }: { name: string }) {
  return (
    <span className="inline-flex items-center rounded-lg border border-edge/50 bg-surface px-2 py-0.5 text-xs text-muted">
      {name}
    </span>
  );
}

export function ResultPill({ result, score }: { result: "win" | "loss" | "pending"; score?: string }) {
  if (result === "pending")
    return <Badge className="border-warning/30 bg-warning/10 text-warning">Agendada</Badge>;
  return result === "win" ? (
    <Badge className="border-success/30 bg-success/10 text-success">Vitória {score ?? ""}</Badge>
  ) : (
    <Badge className="border-danger/30 bg-danger/10 text-danger">Derrota {score ?? ""}</Badge>
  );
}
