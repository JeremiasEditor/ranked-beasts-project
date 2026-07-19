import Link from "next/link";
import { AlertTriangle, ArrowRight, CalendarClock, Coins, Megaphone, ShieldCheck, Swords, TrendingUp, Users } from "lucide-react";
import { TrendLine } from "@/components/charts";
import { Badge, Card, ResultPill, SectionTitle, StatCard } from "@/components/ui";
import { announcements, clanBattles, clanById, CURRENT_SEASON, NEXT_CB, players } from "@/lib/data";
import { daysUntil, fmtDate, fmtPct, kd, winRate } from "@/lib/stats";

export default function DashboardPage() {
  const active = players.filter((p) => p.role !== "banido");
  const titulares = players.filter((p) => p.role === "titular");
  const reservas = players.filter((p) => p.role === "reserva");
  const availableNow = active.filter((p) => p.availability === "confirmado" || p.availability === "disponivel");

  const totalWins = active.reduce((s, p) => s + p.wins, 0);
  const totalLosses = active.reduce((s, p) => s + p.losses, 0);
  const overallWr = (totalWins / (totalWins + totalLosses)) * 100;
  const avgCost = active.reduce((s, p) => s + p.cost, 0) / active.length;
  const avgElo = Math.round(active.reduce((s, p) => s + p.elo2v2, 0) / active.length);
  const weekDqs = 0; // nenhuma DQ registrada na semana corrente

  const opponent = clanById(NEXT_CB.opponentClanId);
  const days = daysUntil(NEXT_CB.date);
  const recent = clanBattles.filter((cb) => cb.result !== "pending").slice(0, 5);

  // evolução do clã: média das séries semanais dos titulares
  const evolution = titulares[0].eloHistory.map((_, i) => {
    const wr = titulares.reduce((s, p) => s + p.eloHistory[i].winRate, 0) / titulares.length;
    const elo = titulares.reduce((s, p) => s + p.eloHistory[i].elo2v2, 0) / titulares.length;
    return { week: titulares[0].eloHistory[i].week, "Win Rate": Math.round(wr), "Elo médio": Math.round(elo / 10) };
  });

  return (
    <div className="space-y-6">
      {/* Hero: próxima CB */}
      <Card glow className="float-in relative overflow-hidden !p-0">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/25 via-transparent to-secondary/10" />
        <div className="relative flex flex-wrap items-center gap-6 p-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-brand bg-gradient-to-br from-primary to-secondary text-3xl shadow-lg shadow-primary/40">
            <Swords className="text-white" size={30} />
          </div>
          <div className="min-w-52 flex-1">
            <p className="text-xs font-semibold uppercase tracking-widest text-secondary">Próxima Clan Battle</p>
            <h1 className="mt-1 text-2xl font-extrabold md:text-3xl">
              vs {opponent.logoEmoji} {opponent.name}
            </h1>
            <p className="mt-1 text-sm text-muted">
              {fmtDate(NEXT_CB.date)} às {NEXT_CB.time} · {NEXT_CB.map} · {NEXT_CB.notes}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <HeroStat label="Dias restantes" value={String(days)} accent />
            <HeroStat label="Modo da semana" value={NEXT_CB.mode} />
            <HeroStat label="Saldo da semana" value={String(NEXT_CB.saldo)} />
          </div>
          <Link
            href="/ia"
            className="group flex items-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/40 transition-all hover:bg-primary-hover"
          >
            Montar elenco com IA
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
        <div className="relative flex items-center gap-2 border-t border-white/5 bg-black/20 px-6 py-2.5 text-xs text-muted">
          <Users size={13} className="text-success" />
          <span className="font-semibold text-success">{availableNow.length} jogadores disponíveis</span>
          <span>· {active.filter((p) => p.availability === "talvez").length} talvez · {active.filter((p) => p.availability === "nao_respondeu").length} sem resposta · {active.filter((p) => p.availability === "ausente").length} ausentes</span>
        </div>
      </Card>

      {/* Cards rápidos */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Jogadores" value={titulares.length} hint={`${active.length} no clã`} icon={<Users size={16} />} />
        <StatCard label="Reservas" value={reservas.length} hint="2 exigidas por CB" icon={<ShieldCheck size={16} />} />
        <StatCard label="DQ da semana" value={weekDqs} hint="Meta: zero" icon={<AlertTriangle size={16} />} tone={weekDqs === 0 ? "success" : "danger"} />
        <StatCard label="Win Rate geral" value={fmtPct(overallWr)} hint={`${totalWins}V · ${totalLosses}D`} icon={<TrendingUp size={16} />} tone="primary" />
        <StatCard label="Média de custo" value={avgCost.toFixed(0)} hint="por jogador ativo" icon={<Coins size={16} />} />
        <StatCard label="Elo médio 2v2" value={avgElo} hint="jogadores ativos" icon={<Swords size={16} />} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Evolução */}
        <Card className="lg:col-span-2">
          <SectionTitle
            action={
              <div className="flex gap-3 text-xs text-muted">
                <LegendDot color="#a855f7" label="Win Rate (%)" />
                <LegendDot color="#0891b2" label="Elo médio (÷10)" />
              </div>
            }
          >
            Evolução do clã — 16 semanas
          </SectionTitle>
          <TrendLine
            data={evolution}
            xKey="week"
            series={[
              { key: "Win Rate", name: "Win Rate (%)" },
              { key: "Elo médio", name: "Elo médio (÷10)" },
            ]}
            height={260}
          />
        </Card>

        {/* Tabela do campeonato */}
        <Card>
          <SectionTitle
            action={
              <Link href="/temporadas" className="text-xs font-medium text-secondary hover:underline">
                Ver temporada
              </Link>
            }
          >
            Tabela — {CURRENT_SEASON.name.split(" — ")[0]}
          </SectionTitle>
          <ol className="space-y-1.5">
            {CURRENT_SEASON.standings.map((row, i) => {
              const clan = clanById(row.clanId);
              return (
                <li
                  key={row.clanId}
                  className={`flex items-center gap-3 rounded-2xl px-3 py-2 text-sm ${clan.isOurs ? "bg-primary/15 shadow-[inset_0_0_0_1px_rgba(168,85,247,0.3)]" : "hover:bg-white/5"}`}
                >
                  <span className={`w-5 text-center font-bold tabular-nums ${i === 0 ? "text-warning" : "text-faint"}`}>{i + 1}</span>
                  <span className="text-base">{clan.logoEmoji}</span>
                  <span className="flex-1 truncate font-medium">{clan.name}</span>
                  <span className="text-xs text-faint">{row.wins}V-{row.losses}D</span>
                  <span className="w-12 text-right font-bold tabular-nums">{row.points}</span>
                </li>
              );
            })}
          </ol>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Últimos resultados */}
        <Card className="lg:col-span-2">
          <SectionTitle
            action={
              <Link href="/clan-battles" className="text-xs font-medium text-secondary hover:underline">
                Todas as CBs
              </Link>
            }
          >
            Últimos resultados
          </SectionTitle>
          <ul className="divide-y divide-white/5">
            {recent.map((cb) => {
              const opp = clanById(cb.opponentClanId);
              return (
                <li key={cb.id} className="flex flex-wrap items-center gap-3 py-2.5 text-sm">
                  <CalendarClock size={14} className="text-faint" />
                  <span className="w-14 tabular-nums text-muted">{fmtDate(cb.date).slice(0, 5)}</span>
                  <span className="text-base">{opp.logoEmoji}</span>
                  <span className="min-w-28 flex-1 font-medium">{opp.name}</span>
                  <Badge className="border-edge/50 bg-surface text-muted">{cb.mode}</Badge>
                  <span className="hidden text-xs text-faint sm:block">{cb.map}</span>
                  <ResultPill result={cb.result} score={cb.score} />
                </li>
              );
            })}
          </ul>
        </Card>

        {/* Anúncios */}
        <Card>
          <SectionTitle>Últimos anúncios</SectionTitle>
          <ul className="space-y-3">
            {announcements.map((a) => (
              <li key={a.id} className="rounded-2xl border border-white/5 bg-surface/60 p-3">
                <div className="flex items-center gap-2">
                  <Megaphone size={13} className="text-secondary" />
                  <p className="flex-1 text-sm font-semibold leading-tight">{a.title}</p>
                  {a.pinned && <span className="text-xs">📌</span>}
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs text-muted">{a.body}</p>
                <p className="mt-1.5 text-[11px] text-faint">
                  {a.author} · {fmtDate(a.date)}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

function HeroStat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/25 px-4 py-2.5 backdrop-blur">
      <p className={`text-2xl font-extrabold tabular-nums ${accent ? "text-gradient" : ""}`}>{value}</p>
      <p className="text-[10px] font-medium uppercase tracking-wider text-muted">{label}</p>
    </div>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="h-2 w-2 rounded-full" style={{ background: color }} />
      {label}
    </span>
  );
}
