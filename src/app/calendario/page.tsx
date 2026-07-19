"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Badge, Card, PageHeader, SectionTitle, cn } from "@/components/ui";
import { calendarEvents } from "@/lib/data";
import type { EventKind } from "@/lib/types";

const KIND_META: Record<EventKind, { label: string; cls: string; dot: string }> = {
  cb: { label: "CB", cls: "border-primary/40 bg-primary/15 text-secondary", dot: "bg-secondary" },
  ct: { label: "CT", cls: "border-cyan-500/30 bg-cyan-500/10 text-cyan-300", dot: "bg-cyan-400" },
  treino: { label: "Treino", cls: "border-success/30 bg-success/10 text-success", dot: "bg-success" },
  reuniao: { label: "Reunião", cls: "border-warning/30 bg-warning/10 text-warning", dot: "bg-warning" },
  evento: { label: "Evento", cls: "border-pink-500/30 bg-pink-500/10 text-pink-300", dot: "bg-pink-400" },
};

const MONTHS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export default function CalendarPage() {
  const now = new Date();
  const [view, setView] = useState<"mensal" | "semanal">("mensal");
  const [month, setMonth] = useState(now.getMonth());
  const [year, setYear] = useState(now.getFullYear());
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  const first = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startPad = first.getDay();
  const cells: (number | null)[] = [
    ...Array.from({ length: startPad }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const iso = (d: number) => `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const eventsOf = (d: number) => calendarEvents.filter((e) => e.date === iso(d));

  function shiftMonth(delta: number) {
    const next = new Date(year, month + delta, 1);
    setMonth(next.getMonth());
    setYear(next.getFullYear());
  }

  // semana corrente (domingo a sábado)
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay());
  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    return d;
  });
  const isoOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  return (
    <div>
      <PageHeader
        title="Calendário"
        subtitle="CBs, CTs, treinos, eventos e reuniões do clã"
        action={
          <div className="flex gap-1 rounded-2xl border border-white/5 bg-surface p-1">
            {(["mensal", "semanal"] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={cn(
                  "rounded-xl px-4 py-1.5 text-sm font-semibold capitalize transition-colors",
                  view === v ? "bg-primary text-white" : "text-muted hover:text-ink"
                )}
              >
                {v}
              </button>
            ))}
          </div>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {Object.entries(KIND_META).map(([k, m]) => (
          <Badge key={k} className={m.cls}>{m.label}</Badge>
        ))}
      </div>

      {view === "mensal" ? (
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <button onClick={() => shiftMonth(-1)} className="rounded-xl p-2 text-muted hover:bg-white/5" aria-label="Mês anterior">
              <ChevronLeft size={18} />
            </button>
            <h2 className="text-lg font-bold">{MONTHS[month]} {year}</h2>
            <button onClick={() => shiftMonth(1)} className="rounded-xl p-2 text-muted hover:bg-white/5" aria-label="Próximo mês">
              <ChevronRight size={18} />
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-semibold uppercase tracking-wider text-faint">
            {WEEKDAYS.map((d) => <div key={d} className="py-1">{d}</div>)}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-1.5">
            {cells.map((d, i) => {
              if (d === null) return <div key={`pad-${i}`} />;
              const evs = eventsOf(d);
              const isToday = iso(d) === today;
              return (
                <div
                  key={d}
                  className={cn(
                    "min-h-20 rounded-2xl border p-1.5 text-left transition-colors",
                    isToday ? "border-secondary/50 bg-primary/10" : "border-white/5 bg-surface/50 hover:bg-white/[0.04]"
                  )}
                >
                  <p className={cn("text-xs font-bold tabular-nums", isToday ? "text-secondary" : "text-muted")}>{d}</p>
                  <div className="mt-1 space-y-1">
                    {evs.map((e) => (
                      <div key={e.id} className={cn("truncate rounded-lg border px-1.5 py-0.5 text-[10px] font-medium", KIND_META[e.kind].cls)} title={`${e.time} — ${e.title}`}>
                        {e.time} {e.title}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      ) : (
        <Card>
          <SectionTitle>
            Semana de {weekDates[0].getDate()}/{String(weekDates[0].getMonth() + 1).padStart(2, "0")} a {weekDates[6].getDate()}/{String(weekDates[6].getMonth() + 1).padStart(2, "0")}
          </SectionTitle>
          <div className="grid gap-3 md:grid-cols-7">
            {weekDates.map((d, i) => {
              const dIso = isoOf(d);
              const evs = calendarEvents.filter((e) => e.date === dIso);
              const isToday = dIso === today;
              return (
                <div key={dIso} className={cn("rounded-2xl border p-3", isToday ? "border-secondary/50 bg-primary/10" : "border-white/5 bg-surface/50")}>
                  <p className="text-xs font-semibold uppercase tracking-wider text-faint">{WEEKDAYS[i % 7]}</p>
                  <p className={cn("text-xl font-bold tabular-nums", isToday && "text-secondary")}>{d.getDate()}</p>
                  <div className="mt-2 space-y-1.5">
                    {evs.length === 0 && <p className="text-[11px] text-faint">Livre</p>}
                    {evs.map((e) => (
                      <div key={e.id} className={cn("rounded-xl border p-2 text-[11px] font-medium leading-tight", KIND_META[e.kind].cls)}>
                        <p className="font-bold">{e.time}</p>
                        <p className="mt-0.5">{e.title}</p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      <Card className="mt-6">
        <SectionTitle>Próximos compromissos</SectionTitle>
        {calendarEvents.filter((e) => e.date >= today).length === 0 && (
          <p className="rounded-2xl border border-dashed border-edge/60 px-4 py-8 text-center text-sm text-faint">
            Nenhum compromisso agendado — cadastre CBs, treinos e reuniões para vê-los aqui.
          </p>
        )}
        <ul className="divide-y divide-white/5">
          {calendarEvents.filter((e) => e.date >= today).slice(0, 6).map((e) => (
            <li key={e.id} className="flex flex-wrap items-center gap-3 py-2.5 text-sm">
              <span className={cn("h-2 w-2 rounded-full", KIND_META[e.kind].dot)} />
              <span className="w-24 tabular-nums text-muted">{e.date.slice(8)}/{e.date.slice(5, 7)} · {e.time}</span>
              <Badge className={KIND_META[e.kind].cls}>{KIND_META[e.kind].label}</Badge>
              <span className="flex-1 font-medium">{e.title}</span>
              {e.description && <span className="hidden text-xs text-faint md:block">{e.description}</span>}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
