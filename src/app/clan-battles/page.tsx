import { Clapperboard, MapPin, Plus, Star } from "lucide-react";
import { Badge, Card, PageHeader, ResultPill, SectionTitle } from "@/components/ui";
import { clanBattles, clanById, playerName } from "@/lib/data";
import { fmtDate } from "@/lib/stats";

export default function ClanBattlesPage() {
  const upcoming = clanBattles.filter((cb) => cb.result === "pending");
  const past = clanBattles.filter((cb) => cb.result !== "pending");

  return (
    <div>
      <PageHeader
        title="Clan Battles"
        subtitle="Cadastro completo — data, hora, modo, saldo, mapa, adversário, resultado, replay e observações"
        action={
          <button className="flex items-center gap-2 rounded-2xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/30 transition-colors hover:bg-primary-hover">
            <Plus size={16} /> Cadastrar CB
          </button>
        }
      />

      <SectionTitle>Próximas</SectionTitle>
      <div className="mb-8 grid gap-4">
        {upcoming.length === 0 && (
          <Card>
            <p className="py-6 text-center text-sm text-faint">Nenhuma CB agendada — clique em &quot;Cadastrar CB&quot; para criar a próxima.</p>
          </Card>
        )}
        {upcoming.map((cb) => {
          const opp = clanById(cb.opponentClanId);
          return (
            <Card key={cb.id} glow className="float-in flex flex-wrap items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-brand text-2xl" style={{ background: `${opp.color}22` }}>
                {opp.logoEmoji}
              </div>
              <div className="min-w-48 flex-1">
                <p className="text-lg font-bold">vs {opp.name}</p>
                <p className="text-sm text-muted">
                  {fmtDate(cb.date)} às {cb.time} · <MapPin size={12} className="inline" /> {cb.map}
                </p>
                {cb.notes && <p className="mt-1 text-xs text-warning/90">⚠ {cb.notes}</p>}
              </div>
              <div className="flex items-center gap-2">
                <Badge className="border-edge/50 bg-surface text-muted">{cb.mode}</Badge>
                <Badge className="border-primary/30 bg-primary/10 text-secondary">Saldo {cb.saldo}</Badge>
                <ResultPill result="pending" />
              </div>
            </Card>
          );
        })}
      </div>

      <SectionTitle>Realizadas</SectionTitle>
      <div className="grid gap-4">
        {past.length === 0 && (
          <Card>
            <p className="py-6 text-center text-sm text-faint">Nenhuma CB realizada ainda — os resultados registrados aparecem aqui.</p>
          </Card>
        )}
        {past.map((cb) => {
          const opp = clanById(cb.opponentClanId);
          return (
            <Card key={cb.id} className="float-in">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-brand text-xl" style={{ background: `${opp.color}22` }}>
                  {opp.logoEmoji}
                </div>
                <div className="min-w-44 flex-1">
                  <p className="font-bold">vs {opp.name}</p>
                  <p className="text-xs text-muted">
                    {fmtDate(cb.date)} · {cb.time} · {cb.map}
                  </p>
                </div>
                <Badge className="border-edge/50 bg-surface text-muted">{cb.mode}</Badge>
                <Badge className="border-primary/30 bg-primary/10 text-secondary">Saldo {cb.saldo}</Badge>
                {cb.replayCode && (
                  <Badge className="border-cyan-500/20 bg-cyan-500/10 font-mono text-cyan-300">
                    <Clapperboard size={11} /> {cb.replayCode}
                  </Badge>
                )}
                <ResultPill result={cb.result} score={cb.score} />
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-white/5 pt-3 text-xs text-muted">
                <span>
                  <span className="font-semibold uppercase tracking-wider text-faint">Elenco: </span>
                  {cb.lineup.map(playerName).join(", ")}
                </span>
                {cb.reserves.length > 0 && (
                  <span>
                    <span className="font-semibold uppercase tracking-wider text-faint">Reservas: </span>
                    {cb.reserves.map(playerName).join(", ")}
                  </span>
                )}
                {cb.mvpPlayerId && (
                  <span className="flex items-center gap-1 text-warning">
                    <Star size={12} /> MVP: {playerName(cb.mvpPlayerId)}
                  </span>
                )}
              </div>
              {cb.notes && <p className="mt-2 text-xs text-faint">📝 {cb.notes}</p>}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
