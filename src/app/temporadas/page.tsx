import { CalendarRange, Copy, Pencil, Plus, ScrollText } from "lucide-react";
import { Badge, Card, PageHeader, SectionTitle, cn } from "@/components/ui";
import { clanById, seasons } from "@/lib/data";
import { fmtDate } from "@/lib/stats";

const STATUS_META = {
  ativa: { label: "Ativa", cls: "border-success/30 bg-success/10 text-success" },
  finalizada: { label: "Finalizada", cls: "border-edge/50 bg-surface text-muted" },
  planejada: { label: "Planejada", cls: "border-warning/30 bg-warning/10 text-warning" },
} as const;

export default function SeasonsPage() {
  return (
    <div>
      <PageHeader
        title="Temporadas"
        subtitle="Crie, edite, finalize e duplique temporadas — cada uma guarda tabela, resultados, custos e regras"
        action={
          <button className="flex items-center gap-2 rounded-2xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/30 transition-colors hover:bg-primary-hover">
            <Plus size={16} /> Nova temporada
          </button>
        }
      />

      <div className="space-y-6">
        {seasons.map((s) => {
          const meta = STATUS_META[s.status];
          return (
            <Card key={s.id} glow={s.status === "ativa"} className="float-in">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-bold">{s.name}</h2>
                    <Badge className={meta.cls}>{meta.label}</Badge>
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                    <CalendarRange size={14} /> {fmtDate(s.startDate)} — {fmtDate(s.endDate)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <ActionBtn icon={<Pencil size={14} />} label="Editar" />
                  <ActionBtn icon={<Copy size={14} />} label="Duplicar" />
                  {s.status === "ativa" && <ActionBtn icon={<ScrollText size={14} />} label="Finalizar" danger />}
                </div>
              </div>

              <div className="mt-5 grid gap-6 lg:grid-cols-2">
                <div>
                  <SectionTitle>Regras da temporada</SectionTitle>
                  {s.rules.length === 0 && (
                    <p className="rounded-2xl border border-dashed border-edge/60 px-4 py-8 text-center text-sm text-faint">
                      Nenhuma regra cadastrada ainda.
                    </p>
                  )}
                  <ul className="space-y-1.5 text-sm text-muted">
                    {s.rules.map((r, i) => (
                      <li key={i} className="flex items-start gap-2 rounded-xl bg-surface/60 px-3 py-2">
                        <span className="text-secondary">§</span> {r}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <SectionTitle>Tabela</SectionTitle>
                  {s.standings.length === 0 ? (
                    <p className="rounded-2xl border border-dashed border-edge/60 px-4 py-8 text-center text-sm text-faint">
                      Tabela será gerada quando a temporada iniciar.
                    </p>
                  ) : (
                    <ol className="space-y-1">
                      {s.standings.map((row, i) => {
                        const clan = clanById(row.clanId);
                        return (
                          <li
                            key={row.clanId}
                            className={cn(
                              "flex items-center gap-3 rounded-xl px-3 py-1.5 text-sm",
                              clan.isOurs ? "bg-primary/15 shadow-[inset_0_0_0_1px_rgba(168,85,247,0.3)]" : ""
                            )}
                          >
                            <span className={cn("w-5 text-center font-bold tabular-nums", i === 0 ? "text-warning" : "text-faint")}>{i + 1}</span>
                            <span>{clan.logoEmoji}</span>
                            <span className="flex-1 truncate font-medium">{clan.name}</span>
                            <span className="text-xs text-faint">{row.wins}V-{row.losses}D</span>
                            <span className="w-12 text-right font-bold tabular-nums">{row.points}</span>
                          </li>
                        );
                      })}
                    </ol>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function ActionBtn({ icon, label, danger }: { icon: React.ReactNode; label: string; danger?: boolean }) {
  return (
    <button
      className={cn(
        "flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors",
        danger
          ? "border-danger/30 bg-danger/10 text-danger hover:bg-danger/20"
          : "border-white/10 bg-surface text-muted hover:bg-white/5 hover:text-ink"
      )}
    >
      {icon} {label}
    </button>
  );
}
