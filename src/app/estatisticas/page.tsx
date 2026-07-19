"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Crown, Flame, Medal, ShieldCheck, Star, Swords, Trophy } from "lucide-react";
import { CompareRadar, DonutChart, SimpleBars, TrendLine } from "@/components/charts";
import { Avatar, Badge, Card, PageHeader, SectionTitle, StatCard, cn } from "@/components/ui";
import { players } from "@/lib/data";
import { fmtKd, fmtPct, kd, lossRate, winRate } from "@/lib/stats";
import type { Player } from "@/lib/types";

type Tab = "geral" | "comparacao" | "hall";

export default function StatsPage() {
  return (
    <Suspense>
      <StatsInner />
    </Suspense>
  );
}

function StatsInner() {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<Tab>(searchParams.get("comparar") ? "comparacao" : "geral");

  return (
    <div>
      <PageHeader title="Estatísticas" subtitle="Dashboard completo do clã — desempenho, comparações e recordes" />
      <div className="mb-6 flex gap-1 rounded-2xl border border-white/5 bg-surface p-1 sm:w-fit">
        {(
          [
            ["geral", "Visão geral"],
            ["comparacao", "Comparação"],
            ["hall", "Hall da Fama"],
          ] as [Tab, string][]
        ).map(([t, label]) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "flex-1 rounded-xl px-4 py-2 text-sm font-semibold transition-colors sm:flex-none",
              tab === t ? "bg-primary text-white shadow" : "text-muted hover:text-ink"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "geral" && <Overview />}
      {tab === "comparacao" && <Compare initialA={searchParams.get("comparar")} />}
      {tab === "hall" && <HallOfFame />}
    </div>
  );
}

// ————— Visão geral —————

function Overview() {
  const active = players.filter((p) => p.role !== "banido");
  const totalWins = active.reduce((s, p) => s + p.wins, 0);
  const totalLosses = active.reduce((s, p) => s + p.losses, 0);
  const totalGames = totalWins + totalLosses;
  const wr = totalGames === 0 ? 0 : (totalWins / totalGames) * 100;

  const weaponCount = new Map<string, number>();
  for (const p of active) weaponCount.set(p.mainWeapon, (weaponCount.get(p.mainWeapon) ?? 0) + 1);
  const weaponData = [...weaponCount.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, value]) => ({ name, value }));

  const costData = active
    .slice()
    .sort((a, b) => b.cost - a.cost)
    .map((p) => ({ name: p.nickname, custo: p.cost }));

  const historyWeeks = active[0]?.eloHistory ?? [];
  const evolution = historyWeeks.map((_, i) => {
    const withHistory = active.filter((p) => p.eloHistory[i]);
    return {
      week: historyWeeks[i].week,
      "Win Rate": Math.round(withHistory.reduce((s, p) => s + p.eloHistory[i].winRate, 0) / Math.max(1, withHistory.length)),
    };
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Win Rate" value={totalGames === 0 ? "—" : fmtPct(wr)} hint={`${totalWins} vitórias`} tone="success" icon={<Trophy size={16} />} />
        <StatCard label="Loss Rate" value={totalGames === 0 ? "—" : fmtPct(100 - wr)} hint={`${totalLosses} derrotas`} tone="danger" icon={<Swords size={16} />} />
        <StatCard label="Média de custo" value={(active.reduce((s, p) => s + p.cost, 0) / active.length).toFixed(0)} hint="jogadores ativos" icon={<Medal size={16} />} />
        <StatCard label="Média de elo 2v2" value={Math.round(active.reduce((s, p) => s + p.elo2v2, 0) / active.length)} icon={<Crown size={16} />} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <SectionTitle>Main weapons do elenco</SectionTitle>
          <DonutChart data={weaponData} height={220} />
        </Card>
        <Card>
          <SectionTitle>Win Rate do clã por semana</SectionTitle>
          {evolution.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-edge/60 px-4 py-16 text-center text-sm text-faint">
              Sem histórico semanal ainda — registre CBs para acompanhar a evolução.
            </p>
          ) : (
            <TrendLine data={evolution} xKey="week" series={[{ key: "Win Rate", name: "Win Rate (%)" }]} height={220} />
          )}
        </Card>
      </div>
      <Card>
        <SectionTitle>Custo por jogador</SectionTitle>
        <div className="overflow-x-auto">
          <div className="min-w-[640px]">
            <SimpleBars data={costData} xKey="name" yKey="custo" name="Custo" height={240} />
          </div>
        </div>
      </Card>
    </div>
  );
}

// ————— Comparação —————

function Compare({ initialA }: { initialA: string | null }) {
  const [aId, setAId] = useState(initialA && players.some((p) => p.id === initialA) ? initialA : players[0].id);
  const [bId, setBId] = useState(players[1].id);
  const a = players.find((p) => p.id === aId)!;
  const b = players.find((p) => p.id === bId)!;

  const radar = useMemo(
    () => [
      { metric: "Win Rate", a: winRate(a), b: winRate(b) },
      { metric: "KD (×40)", a: Math.min(100, kd(a) * 40), b: Math.min(100, kd(b) * 40) },
      { metric: "Elo 2v2 (‰)", a: (a.elo2v2 / 2500) * 100, b: (b.elo2v2 / 2500) * 100 },
      { metric: "Consistência", a: a.consistency * 100, b: b.consistency * 100 },
      { metric: "Presença", a: a.attendanceRate * 100, b: b.attendanceRate * 100 },
      { metric: "Disciplina", a: Math.max(0, 100 - a.dqs * 18), b: Math.max(0, 100 - b.dqs * 18) },
    ],
    [a, b]
  );

  const rows: [string, (p: Player) => string | number, "higher" | "lower"][] = [
    ["Elo 1v1", (p) => p.elo1v1, "higher"],
    ["Elo 2v2", (p) => p.elo2v2, "higher"],
    ["KD", (p) => fmtKd(kd(p)), "higher"],
    ["Win Rate", (p) => fmtPct(winRate(p)), "higher"],
    ["Loss Rate", (p) => fmtPct(lossRate(p)), "lower"],
    ["DQs", (p) => p.dqs, "lower"],
    ["CBs jogadas", (p) => p.cbs, "higher"],
    ["MVPs", (p) => p.mvps, "higher"],
    ["Custo", (p) => p.cost, "lower"],
    ["Maior win streak", (p) => p.bestWinStreak, "higher"],
  ];

  const numeric: Record<string, (p: Player) => number> = {
    "Elo 1v1": (p) => p.elo1v1,
    "Elo 2v2": (p) => p.elo2v2,
    KD: (p) => kd(p),
    "Win Rate": (p) => winRate(p),
    "Loss Rate": (p) => lossRate(p),
    DQs: (p) => p.dqs,
    "CBs jogadas": (p) => p.cbs,
    MVPs: (p) => p.mvps,
    Custo: (p) => p.cost,
    "Maior win streak": (p) => p.bestWinStreak,
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <div className="mb-4 grid grid-cols-2 gap-3">
          <PlayerSelect value={aId} onChange={setAId} exclude={bId} color="#a855f7" />
          <PlayerSelect value={bId} onChange={setBId} exclude={aId} color="#0891b2" />
        </div>
        <CompareRadar data={radar} aName={a.nickname} bName={b.nickname} height={320} />
        <div className="mt-2 flex justify-center gap-5 text-xs text-muted">
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[#a855f7]" /> {a.nickname}</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[#0891b2]" /> {b.nickname}</span>
        </div>
      </Card>
      <Card>
        <SectionTitle>Frente a frente</SectionTitle>
        <table className="w-full text-sm">
          <tbody>
            {rows.map(([label, fmt, dir]) => {
              const va = numeric[label](a);
              const vb = numeric[label](b);
              const aWins = dir === "higher" ? va > vb : va < vb;
              const bWins = dir === "higher" ? vb > va : vb < va;
              return (
                <tr key={label} className="border-b border-white/5 last:border-0">
                  <td className={cn("py-2.5 text-right font-semibold tabular-nums", aWins ? "text-success" : "text-muted")}>{fmt(a)}</td>
                  <td className="px-4 py-2.5 text-center text-xs uppercase tracking-wider text-faint">{label}</td>
                  <td className={cn("py-2.5 text-left font-semibold tabular-nums", bWins ? "text-success" : "text-muted")}>{fmt(b)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function PlayerSelect({ value, onChange, exclude, color }: { value: string; onChange: (v: string) => void; exclude: string; color: string }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-2xl border bg-surface px-3 py-2.5 text-sm font-semibold focus:outline-none"
      style={{ borderColor: `${color}66` }}
    >
      {players
        .filter((p) => p.id !== exclude)
        .map((p) => (
          <option key={p.id} value={p.id}>
            {p.nickname} · custo {p.cost}
          </option>
        ))}
    </select>
  );
}

// ————— Hall da Fama —————

function HallOfFame() {
  const active = players.filter((p) => p.role !== "banido");
  const top = (fn: (p: Player) => number, dir: 1 | -1 = 1) =>
    [...active].sort((a, b) => (fn(b) - fn(a)) * dir)[0];

  const records = [
    { title: "Mais CBs", icon: <Swords size={18} />, player: top((p) => p.cbs), value: (p: Player) => `${p.cbs} CBs` },
    { title: "Mais MVPs", icon: <Star size={18} />, player: top((p) => p.mvps), value: (p: Player) => `${p.mvps} MVPs` },
    { title: "Mais vitórias", icon: <Trophy size={18} />, player: top((p) => p.wins), value: (p: Player) => `${p.wins} vitórias` },
    { title: "Maior Win Streak", icon: <Flame size={18} />, player: top((p) => p.bestWinStreak), value: (p: Player) => `${p.bestWinStreak} seguidas` },
    { title: "Maior KD", icon: <Crown size={18} />, player: top((p) => kd(p)), value: (p: Player) => `KD ${fmtKd(kd(p))}` },
    { title: "Menos DQs", icon: <ShieldCheck size={18} />, player: top((p) => -(p.dqs * 1000) + p.cbs), value: (p: Player) => `${p.dqs} DQs em ${p.cbs} CBs` },
    {
      title: "Melhor temporada",
      icon: <Medal size={18} />,
      player: top((p) => Math.max(0, ...p.seasonStats.map((s) => s.wins - s.losses))),
      value: (p: Player) => {
        const best = [...p.seasonStats].sort((x, y) => y.wins - y.losses - (x.wins - x.losses))[0];
        return best ? `${best.wins}V-${best.losses}D` : "sem temporadas registradas";
      },
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {records.map((r, i) => (
        <Card key={r.title} glow={i === 0} className="float-in text-center" >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-primary/30 to-secondary/20 text-warning">
            {r.icon}
          </div>
          <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-muted">{r.title}</p>
          <div className="mt-3 flex items-center justify-center gap-2.5">
            <Avatar player={r.player} size={38} />
            <div className="text-left">
              <p className="font-bold">{r.player.nickname}</p>
              <p className="text-xs text-secondary">{r.value(r.player)}</p>
            </div>
          </div>
          <Badge className="mt-4 border-warning/30 bg-warning/10 text-warning">🏆 Recorde do clã</Badge>
        </Card>
      ))}
    </div>
  );
}
