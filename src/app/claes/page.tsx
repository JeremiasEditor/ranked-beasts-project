import { Crown, Shield, Users } from "lucide-react";
import { Badge, Card, PageHeader, ProgressBar, SectionTitle } from "@/components/ui";
import { clans, players } from "@/lib/data";
import { fmtPct } from "@/lib/stats";

export default function ClansPage() {
  return (
    <div>
      <PageHeader
        title="Clãs"
        subtitle="Todos os clãs do campeonato — cadastro completo, pontuação e histórico"
        action={
          <button className="flex items-center gap-2 rounded-2xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/30 transition-colors hover:bg-primary-hover">
            <Shield size={16} /> Cadastrar clã
          </button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {clans.map((clan) => {
          const wr = (clan.wins / (clan.wins + clan.losses)) * 100;
          return (
            <Card key={clan.id} glow={clan.isOurs} className="float-in relative overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-1" style={{ background: `linear-gradient(90deg, ${clan.color}, transparent)` }} />
              <div className="flex items-center gap-4">
                <div
                  className="flex h-14 w-14 items-center justify-center rounded-brand text-2xl"
                  style={{ background: `${clan.color}22`, boxShadow: `inset 0 0 0 1px ${clan.color}55` }}
                >
                  {clan.logoEmoji}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate text-lg font-bold">{clan.name}</h3>
                    <Badge className="border-edge/50 bg-surface font-mono text-muted">[{clan.tag}]</Badge>
                  </div>
                  {clan.isOurs && <Badge className="mt-1 border-primary/40 bg-primary/15 text-secondary">Nosso clã</Badge>}
                </div>
                <div className="text-right">
                  <p className="text-2xl font-extrabold tabular-nums">{clan.points}</p>
                  <p className="text-[10px] uppercase tracking-wider text-faint">pontos</p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl border border-white/5 bg-surface/60 p-2.5">
                  <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-faint">
                    <Crown size={11} className="text-warning" /> Líder
                  </p>
                  <p className="mt-0.5 font-semibold">{clan.leader}</p>
                </div>
                <div className="rounded-2xl border border-white/5 bg-surface/60 p-2.5">
                  <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-faint">
                    <Shield size={11} className="text-secondary" /> Co-líder
                  </p>
                  <p className="mt-0.5 font-semibold">{clan.coLeader}</p>
                </div>
              </div>

              <div className="mt-3">
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="text-muted">Win rate da temporada</span>
                  <span className="font-semibold tabular-nums">{fmtPct(wr)} · {clan.wins}V-{clan.losses}D</span>
                </div>
                <ProgressBar value={wr} tone={wr >= 60 ? "success" : wr >= 45 ? "primary" : "danger"} />
              </div>

              <p className="mt-3 flex items-center gap-1.5 text-xs text-faint">
                <Users size={12} />
                {clan.isOurs ? `${players.length} jogadores cadastrados` : "Elenco adversário — scouting disponível no histórico"}
              </p>
            </Card>
          );
        })}
      </div>

      <Card className="mt-6">
        <SectionTitle>Histórico entre temporadas</SectionTitle>
        <p className="text-sm text-muted">
          O Ranked Beasts terminou a Temporada 6 em 2º lugar (1698 pts) e lidera a Temporada 7 com 1840 pts.
          O maior rival direto é o <span className="font-semibold text-ink">Void Reapers</span> — confronto direto: 3 vitórias e 2 derrotas nos últimos 5 encontros.
        </p>
      </Card>
    </div>
  );
}
