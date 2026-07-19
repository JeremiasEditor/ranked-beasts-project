import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Coins, MessageSquareQuote, Scale, Swords } from "lucide-react";
import { TrendArea, TrendLine } from "@/components/charts";
import { AvailabilityBadge, Avatar, Badge, Card, ProgressBar, ResultPill, RoleBadge, SectionTitle, StatCard, WeaponTag } from "@/components/ui";
import { players, seasons } from "@/lib/data";
import { fmtDate, fmtKd, fmtPct, kd, lossRate, winRate } from "@/lib/stats";

export function generateStaticParams() {
  return players.map((p) => ({ id: p.id }));
}

export default async function PlayerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = players.find((x) => x.id === id);
  if (!p) notFound();

  const rankByElo = [...players].sort((a, b) => b.elo2v2 - a.elo2v2).findIndex((x) => x.id === p.id) + 1;

  const timeline = [
    ...p.costHistory.map((c) => ({
      date: c.date,
      icon: <Coins size={13} />,
      text: `Custo ${c.from} → ${c.to} — ${c.reason}`,
      tone: c.to > c.from ? "text-success" : "text-danger",
    })),
    { date: p.joinedAt, icon: <CalendarDays size={13} />, text: "Entrou no clã Ranked Beasts", tone: "text-secondary" },
  ].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-6">
      <Link href="/jogadores" className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-ink">
        <ArrowLeft size={15} /> Voltar para jogadores
      </Link>

      {/* Cabeçalho do perfil */}
      <Card glow className="float-in relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/15 via-transparent to-transparent" />
        <div className="relative flex flex-wrap items-center gap-5">
          <Avatar player={p} size={72} />
          <div className="min-w-48 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold md:text-3xl">{p.nickname}</h1>
              <RoleBadge role={p.role} />
              <AvailabilityBadge value={p.availability} />
            </div>
            <p className="mt-1 text-sm text-muted">
              {p.discord} · {p.steam} · ID Brawlhalla {p.brawlhallaId}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <WeaponTag name={`Main: ${p.mainWeapon}`} />
              <WeaponTag name={`Sec: ${p.secondaryWeapon}`} />
              <Badge className="border-primary/30 bg-primary/10 font-bold text-secondary">Custo {p.cost}</Badge>
              <Badge className="border-edge/50 bg-surface text-muted">#{rankByElo} do clã em Elo 2v2</Badge>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl border border-white/10 bg-black/25 px-4 py-2.5">
              <p className="text-xl font-extrabold tabular-nums">{p.elo1v1}</p>
              <p className="text-[10px] uppercase tracking-wider text-muted">Elo 1v1</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/25 px-4 py-2.5">
              <p className="text-xl font-extrabold tabular-nums">{p.elo2v2}</p>
              <p className="text-[10px] uppercase tracking-wider text-muted">Elo 2v2</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/25 px-4 py-2.5">
              <p className="text-xl font-extrabold tabular-nums text-gradient">{fmtPct(winRate(p))}</p>
              <p className="text-[10px] uppercase tracking-wider text-muted">Win Rate</p>
            </div>
          </div>
        </div>
        {p.notes && (
          <p className="relative mt-4 rounded-2xl border border-warning/20 bg-warning/5 px-4 py-2 text-sm text-warning/90">
            📋 {p.notes}
          </p>
        )}
      </Card>

      {/* Estatísticas completas */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 xl:grid-cols-8">
        <StatCard label="CBs" value={p.cbs} />
        <StatCard label="Torneios" value={p.tournaments} />
        <StatCard label="MVPs" value={p.mvps} tone="warning" />
        <StatCard label="DQs" value={p.dqs} tone={p.dqs === 0 ? "success" : p.dqs >= 3 ? "danger" : "warning"} />
        <StatCard label="KD" value={fmtKd(kd(p))} hint={`${p.stocksTaken} tiradas · ${p.stocksLost} perdidas`} />
        <StatCard label="Loss Rate" value={fmtPct(lossRate(p))} hint={`${p.losses} derrotas`} />
        <StatCard label="Win Streak" value={p.bestWinStreak} hint={`pior: ${p.worstLoseStreak} derrotas`} tone="success" />
        <StatCard
          label="Sequência atual"
          value={p.currentStreak > 0 ? `+${p.currentStreak}` : p.currentStreak}
          tone={p.currentStreak > 0 ? "success" : p.currentStreak < 0 ? "danger" : "default"}
          hint={p.currentStreak >= 0 ? "vitórias seguidas" : "derrotas seguidas"}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <SectionTitle>Evolução de Elo 2v2</SectionTitle>
          {p.eloHistory.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-edge/60 px-4 py-16 text-center text-sm text-faint">
              Sem histórico de elo ainda — os dados semanais aparecem aqui.
            </p>
          ) : (
            <TrendArea data={p.eloHistory} xKey="week" yKey="elo2v2" name="Elo 2v2" height={230} />
          )}
        </Card>
        <Card>
          <SectionTitle>Win Rate semanal</SectionTitle>
          {p.eloHistory.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-edge/60 px-4 py-16 text-center text-sm text-faint">
              Sem histórico semanal ainda.
            </p>
          ) : (
            <TrendLine data={p.eloHistory} xKey="week" series={[{ key: "winRate", name: "Win Rate (%)", color: "#0891b2" }]} height={230} />
          )}
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Últimas partidas */}
        <Card className="lg:col-span-2">
          <SectionTitle>Últimas partidas e adversários</SectionTitle>
          {p.recentMatches.length === 0 && (
            <p className="rounded-2xl border border-dashed border-edge/60 px-4 py-12 text-center text-sm text-faint">
              Nenhuma partida registrada ainda.
            </p>
          )}
          {p.recentMatches.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-white/5 text-left text-xs uppercase tracking-wider text-faint">
                  <th className="px-3 py-2 font-semibold">Data</th>
                  <th className="px-3 py-2 font-semibold">Adversário</th>
                  <th className="px-3 py-2 font-semibold">Oponente</th>
                  <th className="px-3 py-2 font-semibold">Modo</th>
                  <th className="px-3 py-2 font-semibold">Stocks</th>
                  <th className="px-3 py-2 font-semibold">Resultado</th>
                </tr>
              </thead>
              <tbody>
                {p.recentMatches.map((m) => (
                  <tr key={m.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]">
                    <td className="px-3 py-2.5 tabular-nums text-muted">{fmtDate(m.date).slice(0, 5)}</td>
                    <td className="px-3 py-2.5 font-medium">{m.opponent}</td>
                    <td className="px-3 py-2.5 text-muted">{m.opponentPlayer}</td>
                    <td className="px-3 py-2.5 text-muted">{m.mode}</td>
                    <td className="px-3 py-2.5 tabular-nums">
                      <span className="text-success">+{m.stocksTaken}</span> / <span className="text-danger">-{m.stocksLost}</span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="flex items-center gap-1.5">
                        <ResultPill result={m.result} score={m.score} />
                        {m.mvp && <span title="MVP da série">⭐</span>}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}
        </Card>

        {/* Perfil competitivo */}
        <Card>
          <SectionTitle>Perfil competitivo</SectionTitle>
          <div className="space-y-4 text-sm">
            <Meter label="Consistência" value={p.consistency * 100} />
            <Meter label="Presença em convocações" value={p.attendanceRate * 100} />
            <Meter label="Win Rate" value={winRate(p)} />
            <div className="rounded-2xl border border-white/5 bg-surface/60 p-3 text-xs text-muted">
              <p className="mb-1 flex items-center gap-1.5 font-semibold text-ink">
                <Scale size={13} className="text-secondary" /> Temporadas
              </p>
              {p.seasonStats.length === 0 && <p className="mt-1 text-faint">Nenhuma temporada registrada ainda.</p>}
              {p.seasonStats.map((s) => {
                const season = seasons.find((x) => x.id === s.seasonId);
                return (
                  <p key={s.seasonId} className="mt-1 flex justify-between">
                    <span>{season?.name.split(" — ")[0]}</span>
                    <span className="tabular-nums">
                      {s.wins}V-{s.losses}D · {s.dqs} DQ · {s.mvps} MVP
                    </span>
                  </p>
                );
              })}
            </div>
            <Link
              href={`/estatisticas?comparar=${p.id}`}
              className="flex items-center justify-center gap-2 rounded-2xl border border-primary/30 bg-primary/10 px-4 py-2.5 font-semibold text-secondary transition-colors hover:bg-primary/20"
            >
              <Swords size={15} /> Comparar com outro jogador
            </Link>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Timeline */}
        <Card>
          <SectionTitle>Timeline e mudanças de custo</SectionTitle>
          <ol className="relative ml-2 space-y-4 border-l border-edge/50 pl-5">
            {timeline.map((t, i) => (
              <li key={i} className="relative">
                <span className={`absolute -left-[27px] flex h-5 w-5 items-center justify-center rounded-full border border-edge/60 bg-card ${t.tone}`}>
                  {t.icon}
                </span>
                <p className="text-sm">{t.text}</p>
                <p className="text-xs text-faint">{fmtDate(t.date)}</p>
              </li>
            ))}
          </ol>
        </Card>

        {/* Comentários do líder */}
        <Card>
          <SectionTitle>Comentários internos do líder</SectionTitle>
          {p.leaderComments.length === 0 && (
            <p className="rounded-2xl border border-dashed border-edge/60 px-4 py-8 text-center text-sm text-faint">
              Nenhum comentário ainda.
            </p>
          )}
          <ul className="space-y-3">
            {p.leaderComments.map((c, i) => (
              <li key={i} className="rounded-2xl border border-white/5 bg-surface/60 p-3">
                <p className="flex items-center gap-2 text-xs font-semibold text-secondary">
                  <MessageSquareQuote size={13} /> {c.author} · {fmtDate(c.date)}
                </p>
                <p className="mt-1.5 text-sm text-muted">{c.text}</p>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-faint">Visível apenas para líder e co-líder.</p>
        </Card>
      </div>
    </div>
  );
}

function Meter({ label, value }: { label: string; value: number }) {
  const tone = value >= 85 ? "success" : value >= 60 ? "primary" : "warning";
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-xs">
        <span className="text-muted">{label}</span>
        <span className="font-semibold tabular-nums">{value.toFixed(0)}%</span>
      </div>
      <ProgressBar value={value} tone={tone} />
    </div>
  );
}
