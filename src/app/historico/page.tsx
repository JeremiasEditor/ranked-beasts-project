import { Coins, Megaphone, Star, Swords, Trophy, UserPlus } from "lucide-react";
import { Card, PageHeader, cn } from "@/components/ui";
import { announcements, clanBattles, clanById, playerName, players, tournaments } from "@/lib/data";
import { fmtDate } from "@/lib/stats";

type Entry = { date: string; icon: React.ReactNode; tone: string; title: string; detail: string };

export default function HistoryPage() {
  const entries: Entry[] = [
    ...clanBattles
      .filter((cb) => cb.result !== "pending")
      .map((cb) => {
        const opp = clanById(cb.opponentClanId);
        return {
          date: cb.date,
          icon: <Swords size={14} />,
          tone: cb.result === "win" ? "text-success" : "text-danger",
          title: `CB vs ${opp.name} — ${cb.result === "win" ? "Vitória" : "Derrota"} ${cb.score}`,
          detail: `${cb.mode} · ${cb.map} · Elenco: ${cb.lineup.map(playerName).join(", ")}${cb.mvpPlayerId ? ` · MVP: ${playerName(cb.mvpPlayerId)}` : ""}`,
        };
      }),
    ...tournaments
      .filter((t) => t.status === "finalizado")
      .map((t) => ({
        date: t.date,
        icon: <Trophy size={14} />,
        tone: "text-warning",
        title: `${t.name} — ${t.placement}`,
        detail: `${t.format}${t.prize ? ` · Premiação: ${t.prize}` : ""}`,
      })),
    ...players.flatMap((p) =>
      p.costHistory.map((c) => ({
        date: c.date,
        icon: <Coins size={14} />,
        tone: c.to > c.from ? "text-success" : "text-danger",
        title: `${p.nickname}: custo ${c.from} → ${c.to}`,
        detail: c.reason,
      }))
    ),
    ...announcements.map((a) => ({
      date: a.date,
      icon: <Megaphone size={14} />,
      tone: "text-secondary",
      title: a.title,
      detail: `${a.author} — ${a.body}`,
    })),
    ...players
      .filter((p) => p.joinedAt >= "2025-06-01")
      .map((p) => ({
        date: p.joinedAt,
        icon: <UserPlus size={14} />,
        tone: "text-cyan-300",
        title: `${p.nickname} entrou no clã`,
        detail: `Custo inicial ${p.costHistory[0]?.from ?? p.cost} · Main ${p.mainWeapon}`,
      })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div>
      <PageHeader title="Histórico" subtitle="Linha do tempo completa do clã — CBs, torneios, custos, anúncios e movimentações" />
      <Card>
        {entries.length === 0 && (
          <p className="rounded-2xl border border-dashed border-edge/60 px-4 py-16 text-center text-sm text-faint">
            O histórico está vazio — CBs, torneios, mudanças de custo e anúncios aparecerão aqui automaticamente.
          </p>
        )}
        <ol className="relative ml-2 space-y-5 border-l border-edge/50 pl-6">
          {entries.map((e, i) => (
            <li key={i} className="float-in relative" style={{ animationDelay: `${Math.min(i * 40, 400)}ms` }}>
              <span className={cn("absolute -left-[31px] flex h-6 w-6 items-center justify-center rounded-full border border-edge/60 bg-card", e.tone)}>
                {e.icon}
              </span>
              <div className="flex flex-wrap items-baseline gap-x-3">
                <p className="font-semibold">{e.title}</p>
                <p className="text-xs tabular-nums text-faint">{fmtDate(e.date)}</p>
              </div>
              <p className="mt-0.5 text-sm text-muted">{e.detail}</p>
            </li>
          ))}
        </ol>
      </Card>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-faint">
        <Star size={12} /> O histórico consolida automaticamente CBs, torneios, mudanças de custo, entradas de membros e anúncios.
      </p>
    </div>
  );
}
