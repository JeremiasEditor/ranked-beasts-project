import { Medal, Plus, Trophy } from "lucide-react";
import { Badge, Card, PageHeader, cn } from "@/components/ui";
import { playerName, tournaments } from "@/lib/data";
import { fmtDate } from "@/lib/stats";

const STATUS = {
  inscrito: { label: "Inscrito", cls: "border-warning/30 bg-warning/10 text-warning" },
  em_andamento: { label: "Em andamento", cls: "border-success/30 bg-success/10 text-success" },
  finalizado: { label: "Finalizado", cls: "border-edge/50 bg-surface text-muted" },
} as const;

export default function TournamentsPage() {
  return (
    <div>
      <PageHeader
        title="Torneios"
        subtitle="Participações do clã em campeonatos externos"
        action={
          <button className="flex items-center gap-2 rounded-2xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/30 transition-colors hover:bg-primary-hover">
            <Plus size={16} /> Registrar torneio
          </button>
        }
      />

      {tournaments.length === 0 && (
        <Card>
          <p className="py-10 text-center text-sm text-faint">
            Nenhum torneio registrado — clique em &quot;Registrar torneio&quot; quando o clã se inscrever em um campeonato.
          </p>
        </Card>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {tournaments.map((t) => {
          const meta = STATUS[t.status];
          const podium = t.placement.startsWith("1º") ? "🥇" : t.placement.startsWith("2º") ? "🥈" : t.placement.startsWith("3º") ? "🥉" : null;
          return (
            <Card key={t.id} className="float-in">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className={cn("flex h-11 w-11 items-center justify-center rounded-brand", podium ? "bg-warning/15" : "bg-primary/15")}>
                    {podium ? <span className="text-xl">{podium}</span> : <Trophy size={18} className="text-secondary" />}
                  </div>
                  <div>
                    <h3 className="font-bold leading-tight">{t.name}</h3>
                    <p className="text-xs text-muted">{fmtDate(t.date)} · {t.format}</p>
                  </div>
                </div>
                <Badge className={meta.cls}>{meta.label}</Badge>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
                {t.placement !== "—" && (
                  <Badge className="border-warning/30 bg-warning/10 text-warning">
                    <Medal size={12} /> {t.placement}
                  </Badge>
                )}
                {t.prize && <Badge className="border-success/30 bg-success/10 text-success">{t.prize}</Badge>}
              </div>
              <p className="mt-3 border-t border-white/5 pt-3 text-xs text-muted">
                <span className="font-semibold uppercase tracking-wider text-faint">Roster: </span>
                {t.roster.map(playerName).join(", ")}
              </p>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
