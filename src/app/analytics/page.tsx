import { ArrowDownRight, ArrowUpRight, CalendarX2, Gamepad2, TrendingDown, TrendingUp, Trophy } from "lucide-react";
import { SimpleBars } from "@/components/charts";
import { Avatar, Badge, Card, PageHeader, ProgressBar, SectionTitle, cn } from "@/components/ui";
import { players } from "@/lib/data";
import { fmtPct, winRate } from "@/lib/stats";
import type { Player } from "@/lib/types";

export default function AnalyticsPage() {
  const active = players.filter((p) => p.role !== "banido");
  const byCbs = [...active].sort((a, b) => b.cbs - a.cbs);
  const byAbsence = [...active].sort((a, b) => a.attendanceRate - b.attendanceRate);
  const byWins = [...active].sort((a, b) => b.wins - a.wins);
  const trend = (p: Player) =>
    p.eloHistory.length < 2 ? 0 : p.eloHistory[p.eloHistory.length - 1].elo2v2 - p.eloHistory[0].elo2v2;
  const improving = [...active].sort((a, b) => trend(b) - trend(a)).slice(0, 4).filter((p) => trend(p) > 0);
  const declining = [...active].sort((a, b) => trend(a) - trend(b)).slice(0, 3).filter((p) => trend(p) < 30);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        subtitle="Dashboards administrativos — participação, presença, evolução e queda de rendimento"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <SectionTitle>
            <span className="flex items-center gap-2"><Gamepad2 size={14} className="text-secondary" /> Quem mais joga</span>
          </SectionTitle>
          <SimpleBars
            data={byCbs.slice(0, 8).map((p) => ({ name: p.nickname, CBs: p.cbs }))}
            xKey="name"
            yKey="CBs"
            name="CBs jogadas"
            height={220}
          />
        </Card>

        <Card>
          <SectionTitle>
            <span className="flex items-center gap-2"><Trophy size={14} className="text-warning" /> Quem mais vence</span>
          </SectionTitle>
          <ul className="space-y-2.5">
            {byWins.slice(0, 6).map((p, i) => (
              <li key={p.id} className="flex items-center gap-3">
                <span className={cn("w-5 text-center text-sm font-bold tabular-nums", i === 0 ? "text-warning" : "text-faint")}>{i + 1}</span>
                <Avatar player={p} size={30} />
                <span className="flex-1 text-sm font-semibold">{p.nickname}</span>
                <span className="text-xs tabular-nums text-muted">{p.wins} vitórias</span>
                <Badge className="border-success/30 bg-success/10 tabular-nums text-success">{fmtPct(winRate(p))}</Badge>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <SectionTitle>
            <span className="flex items-center gap-2"><CalendarX2 size={14} className="text-danger" /> Quem mais falta</span>
          </SectionTitle>
          <ul className="space-y-3">
            {byAbsence.slice(0, 5).map((p) => (
              <li key={p.id}>
                <div className="mb-1 flex items-center gap-2.5">
                  <Avatar player={p} size={26} />
                  <span className="flex-1 text-sm font-semibold">{p.nickname}</span>
                  <span className={cn("text-xs font-semibold tabular-nums", p.attendanceRate < 0.8 ? "text-danger" : "text-muted")}>
                    {fmtPct(p.attendanceRate * 100)} presença
                  </span>
                </div>
                <ProgressBar value={p.attendanceRate * 100} tone={p.attendanceRate < 0.8 ? "danger" : p.attendanceRate < 0.9 ? "warning" : "success"} />
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <SectionTitle>
            <span className="flex items-center gap-2"><TrendingUp size={14} className="text-success" /> Quem está evoluindo</span>
          </SectionTitle>
          {improving.length === 0 && (
            <p className="rounded-2xl border border-dashed border-edge/60 px-4 py-8 text-center text-sm text-faint">
              Sem dados de evolução ainda — o ranking aparece conforme o histórico semanal for registrado.
            </p>
          )}
          <ul className="space-y-2.5">
            {improving.map((p) => (
              <li key={p.id} className="flex items-center gap-3 rounded-2xl border border-success/15 bg-success/5 p-2.5">
                <Avatar player={p} size={30} />
                <div className="flex-1">
                  <p className="text-sm font-semibold">{p.nickname}</p>
                  <p className="text-[11px] text-muted">Elo {p.eloHistory[0].elo2v2} → {p.elo2v2} em 16 semanas</p>
                </div>
                <span className="flex items-center gap-0.5 text-sm font-bold text-success">
                  <ArrowUpRight size={14} /> +{trend(p)}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <SectionTitle>
            <span className="flex items-center gap-2"><TrendingDown size={14} className="text-danger" /> Queda de rendimento</span>
          </SectionTitle>
          {declining.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-edge/60 px-4 py-8 text-center text-sm text-faint">
              Nenhum jogador em queda relevante. 🎉
            </p>
          ) : (
            <ul className="space-y-2.5">
              {declining.map((p) => (
                <li key={p.id} className="flex items-center gap-3 rounded-2xl border border-danger/15 bg-danger/5 p-2.5">
                  <Avatar player={p} size={30} />
                  <div className="flex-1">
                    <p className="text-sm font-semibold">{p.nickname}</p>
                    <p className="text-[11px] text-muted">Sinal de alerta — agendar conversa 1:1</p>
                  </div>
                  <span className="flex items-center gap-0.5 text-sm font-bold text-danger">
                    <ArrowDownRight size={14} /> {trend(p)}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-xs text-faint">Baseado na variação de Elo 2v2 nas últimas 16 semanas.</p>
        </Card>
      </div>
    </div>
  );
}
