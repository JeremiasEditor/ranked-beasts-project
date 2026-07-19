import type { Availability, Player } from "./types";

export function winRate(p: Player): number {
  const total = p.wins + p.losses;
  return total === 0 ? 0 : (p.wins / total) * 100;
}

export function lossRate(p: Player): number {
  const total = p.wins + p.losses;
  return total === 0 ? 0 : (p.losses / total) * 100;
}

export function kd(p: Player): number {
  return p.stocksLost === 0 ? p.stocksTaken : p.stocksTaken / p.stocksLost;
}

export function fmtPct(v: number, digits = 0): string {
  return `${v.toFixed(digits)}%`;
}

export function fmtKd(v: number): string {
  return v.toFixed(2);
}

export function fmtDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

export function fmtDateShort(iso: string): string {
  const [, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}`;
}

export function daysUntil(iso: string, from = new Date("2026-07-19")): number {
  const target = new Date(iso + "T00:00:00");
  return Math.max(0, Math.ceil((target.getTime() - from.getTime()) / 86400000));
}

export const AVAILABILITY_META: Record<
  Availability,
  { label: string; color: string; dot: string }
> = {
  confirmado: { label: "Confirmado", color: "text-success", dot: "bg-success" },
  disponivel: { label: "Disponível", color: "text-emerald-300", dot: "bg-emerald-300" },
  talvez: { label: "Talvez", color: "text-warning", dot: "bg-warning" },
  ausente: { label: "Ausente", color: "text-danger", dot: "bg-danger" },
  nao_respondeu: { label: "Não respondeu", color: "text-muted", dot: "bg-muted" },
};

export const ROLE_META = {
  titular: { label: "Titular", cls: "bg-primary/20 text-secondary border-primary/30" },
  reserva: { label: "Reserva", cls: "bg-cyan-500/10 text-cyan-300 border-cyan-500/20" },
  banido: { label: "Banido", cls: "bg-danger/15 text-danger border-danger/30" },
} as const;
