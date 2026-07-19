"use client";

import { useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, BrainCircuit, CheckCircle2, ChevronDown, Sparkles, TriangleAlert, Wand2 } from "lucide-react";
import { AvailabilityBadge, Avatar, Badge, Card, EmptyState, PageHeader, SectionTitle, Skeleton, cn } from "@/components/ui";
import { NEXT_CB, players } from "@/lib/data";
import { generateRosters, validateRoster } from "@/lib/roster";
import { fmtKd, fmtPct, kd, winRate } from "@/lib/stats";
import { CB_MODES, MODES_SEM_ORDEM, type CbMode, type Player, type RosterInput, type RosterOption } from "@/lib/types";

type ColumnId = "pool" | "team" | "reserves";

export default function IaPage() {
  // ————— parâmetros de entrada —————
  const [mode, setMode] = useState<CbMode>(NEXT_CB?.mode ?? "CB 3x3");
  const [saldoCap, setSaldoCap] = useState(NEXT_CB?.saldo ?? 200);
  const [teamSize, setTeamSize] = useState(3);
  // Regra da temporada: reservas = mesma quantidade do elenco principal
  const [reserveSize, setReserveSize] = useState(3);
  const [allowMaybe, setAllowMaybe] = useState(false);
  const [limiteCaros, setLimiteCaros] = useState(true);
  const [maxDqs, setMaxDqs] = useState<number | null>(null);

  function selectMode(m: CbMode) {
    setMode(m);
    const size = CB_MODES.find((x) => x.mode === m)?.teamSize ?? 3;
    setTeamSize(size);
    setReserveSize(size); // reservas = nº de titulares
  }

  // ————— resultado do gerador —————
  const [options, setOptions] = useState<RosterOption[] | null>(null);
  const [generating, setGenerating] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  // ————— builder drag & drop —————
  const [columns, setColumns] = useState<Record<ColumnId, string[]>>({
    pool: players.filter((p) => p.role !== "banido").map((p) => p.id),
    team: [],
    reserves: [],
  });
  const [dragging, setDragging] = useState<Player | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const input: RosterInput = useMemo(
    () => ({
      mode,
      saldoCap,
      teamSize,
      reserveSize,
      specialRules: { limiteCaros, maxDqsPerPlayer: maxDqs, allowMaybe, requiredPlayerIds: [], excludedPlayerIds: [] },
    }),
    [mode, saldoCap, teamSize, reserveSize, limiteCaros, maxDqs, allowMaybe]
  );

  const team = columns.team.map((id) => players.find((p) => p.id === id)!).filter(Boolean);
  const reserves = columns.reserves.map((id) => players.find((p) => p.id === id)!).filter(Boolean);
  const saldo = team.reduce((s, p) => s + p.cost, 0);
  const issues = useMemo(
    () => (team.length + reserves.length > 0 ? validateRoster(team, reserves, input) : []),
    [team, reserves, input]
  );
  const errors = issues.filter((i) => i.level === "error");

  function generate() {
    setGenerating(true);
    setOptions(null);
    // pequeno delay para dar feedback visual de processamento
    setTimeout(() => {
      setOptions(generateRosters(players, input));
      setGenerating(false);
    }, 650);
  }

  function applyOption(opt: RosterOption) {
    const teamIds = opt.players.map((p) => p.id);
    const resIds = opt.reserves.map((p) => p.id);
    setColumns({
      pool: players.filter((p) => p.role !== "banido" && !teamIds.includes(p.id) && !resIds.includes(p.id)).map((p) => p.id),
      team: teamIds,
      reserves: resIds,
    });
    document.getElementById("builder")?.scrollIntoView({ behavior: "smooth" });
  }

  function onDragStart(e: DragStartEvent) {
    setDragging(players.find((p) => p.id === e.active.id) ?? null);
  }

  function onDragEnd(e: DragEndEvent) {
    setDragging(null);
    const playerId = String(e.active.id);
    const target = e.over?.id as ColumnId | undefined;
    if (!target) return;
    setColumns((prev) => {
      const source = (Object.keys(prev) as ColumnId[]).find((c) => prev[c].includes(playerId));
      if (!source || source === target) return prev;
      return {
        ...prev,
        [source]: prev[source].filter((id) => id !== playerId),
        [target]: [...prev[target], playerId],
      };
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="IA de Escalação"
        subtitle="Gerador automático de elenco com validação de regras em tempo real"
        action={
          <Badge className="border-secondary/30 bg-secondary/10 text-secondary">
            <Sparkles size={12} /> Motor combinatório · sinergia · disponibilidade
          </Badge>
        }
      />

      {/* Parâmetros */}
      <Card className="float-in">
        <SectionTitle>Parâmetros da semana</SectionTitle>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Field label="Modo da semana">
            <div className="grid grid-cols-3 gap-1 rounded-2xl border border-white/5 bg-surface p-1">
              {CB_MODES.map((m) => (
                <button
                  key={m.mode}
                  onClick={() => selectMode(m.mode)}
                  title={m.hint}
                  className={cn(
                    "rounded-xl px-1.5 py-1.5 text-[11px] font-semibold transition-colors",
                    mode === m.mode ? "bg-primary text-white" : "text-muted hover:text-ink"
                  )}
                >
                  {m.mode}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-[11px] text-faint">{CB_MODES.find((m) => m.mode === mode)?.hint}</p>
          </Field>
          <Field label={`Saldo máximo: ${saldoCap}`}>
            <input
              type="range"
              min={100}
              max={400}
              step={10}
              value={saldoCap}
              onChange={(e) => setSaldoCap(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </Field>
          <Field label={`Titulares: ${teamSize}`}>
            <input type="range" min={2} max={6} value={teamSize} onChange={(e) => setTeamSize(Number(e.target.value))} className="w-full accent-primary" />
          </Field>
          <Field label={`Reservas: ${reserveSize}`}>
            <input type="range" min={0} max={4} value={reserveSize} onChange={(e) => setReserveSize(Number(e.target.value))} className="w-full accent-primary" />
          </Field>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Toggle checked={allowMaybe} onChange={setAllowMaybe} label='Permitir "talvez" / sem resposta' />
          <Toggle checked={limiteCaros} onChange={setLimiteCaros} label="Regra do Coliseu: máx. 1 custo ≥ 70 (exceção: 2 de 70)" />
          <Toggle checked={maxDqs !== null} onChange={(v) => setMaxDqs(v ? 3 : null)} label="Bloquear jogadores com mais de 3 DQs" />
          <button
            onClick={generate}
            disabled={generating}
            className="ml-auto flex items-center gap-2 rounded-2xl bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/40 transition-all hover:bg-primary-hover disabled:opacity-60"
          >
            <Wand2 size={16} className={generating ? "animate-pulse" : ""} />
            {generating ? "Analisando elencos…" : "Gerar melhor elenco"}
          </button>
        </div>
      </Card>

      {/* Resultados */}
      {generating && (
        <div className="grid gap-4 md:grid-cols-2">
          {[0, 1].map((i) => (
            <Card key={i}>
              <Skeleton className="h-5 w-36" />
              <div className="mt-4 space-y-2">
                <Skeleton className="h-11 w-full" />
                <Skeleton className="h-11 w-full" />
                <Skeleton className="h-11 w-2/3" />
              </div>
            </Card>
          ))}
        </div>
      )}

      <AnimatePresence>
        {options && options.length === 0 && (
          <Card>
            <EmptyState
              icon="🤖"
              title="Nenhum elenco válido encontrado"
              description="Com as regras atuais não existe combinação dentro do saldo. Aumente o saldo, reduza titulares ou permita disponibilidade 'talvez'."
            />
          </Card>
        )}
        {options && options.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="grid gap-4 md:grid-cols-2">
            {options.map((opt, i) => (
              <Card key={opt.label} glow={i === 0} className="relative">
                {i === 0 && (
                  <span className="absolute -top-2.5 left-5 rounded-full bg-gradient-to-r from-primary to-secondary px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-lg">
                    Recomendado pela IA
                  </span>
                )}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold">{opt.label}</h3>
                    <p className="text-xs text-muted">
                      Saldo {opt.saldo}/{saldoCap} · WR médio {fmtPct(opt.avgWinRate)} · KD médio {fmtKd(opt.avgKd)}
                      {opt.synergyBonus > 0 && ` · sinergia +${opt.synergyBonus}`}
                    </p>
                  </div>
                  <EfficiencyRing value={opt.efficiency} />
                </div>

                <ul className="mt-4 space-y-2">
                  {opt.explanation.map(({ player: p, reasons }) => (
                    <li key={p.id} className="rounded-2xl border border-white/5 bg-surface/60 p-2.5">
                      <button
                        className="flex w-full items-center gap-3 text-left"
                        onClick={() => setExpanded(expanded === `${opt.label}-${p.id}` ? null : `${opt.label}-${p.id}`)}
                      >
                        <Avatar player={p} size={30} />
                        <span className="flex-1 text-sm font-semibold">{p.nickname}</span>
                        <Badge className="border-primary/30 bg-primary/10 tabular-nums text-secondary">{p.cost}</Badge>
                        <span className="text-xs tabular-nums text-muted">{fmtPct(winRate(p))}</span>
                        <ChevronDown size={14} className={cn("text-faint transition-transform", expanded === `${opt.label}-${p.id}` && "rotate-180")} />
                      </button>
                      <AnimatePresence>
                        {expanded === `${opt.label}-${p.id}` && (
                          <motion.ul
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden pl-11 pt-1.5 text-xs text-muted"
                          >
                            {reasons.map((r, j) => (
                              <li key={j} className="flex items-start gap-1.5 py-0.5">
                                <span className="mt-0.5 text-secondary">▸</span> {r}
                              </li>
                            ))}
                          </motion.ul>
                        )}
                      </AnimatePresence>
                    </li>
                  ))}
                </ul>

                {opt.reserves.length > 0 && (
                  <p className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-muted">
                    <span className="font-semibold uppercase tracking-wider text-faint">Reservas ideais:</span>
                    {opt.reserves.map((r) => (
                      <Badge key={r.id} className="border-cyan-500/20 bg-cyan-500/10 text-cyan-300">
                        {r.nickname} · {r.cost}
                      </Badge>
                    ))}
                  </p>
                )}

                {!MODES_SEM_ORDEM.includes(mode) && opt.players.length > 1 && (
                  <p className="mt-2 rounded-xl border border-white/5 bg-surface/60 px-3 py-2 text-xs text-muted">
                    <span className="font-semibold uppercase tracking-wider text-faint">Ordem de jogo: </span>
                    {[...opt.players].sort((a, b) => a.cost - b.cost).map((p) => `${p.nickname} (${p.cost})`).join(" → ")}
                    <span className="text-faint"> — obrigatória do menor para o maior custo</span>
                  </p>
                )}

                <button
                  onClick={() => applyOption(opt)}
                  className="mt-4 w-full rounded-2xl border border-primary/40 bg-primary/10 py-2.5 text-sm font-semibold text-secondary transition-colors hover:bg-primary/25"
                >
                  Aplicar no builder ↓
                </button>
              </Card>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Builder drag & drop */}
      <div id="builder" className="scroll-mt-20">
        <SectionTitle
          action={
            <Badge className={cn("tabular-nums", saldo > saldoCap ? "border-danger/40 bg-danger/10 text-danger" : "border-success/30 bg-success/10 text-success")}>
              Saldo {saldo}/{saldoCap}
            </Badge>
          }
        >
          Builder manual — arraste os jogadores
        </SectionTitle>

        <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd}>
          <div className="grid gap-4 lg:grid-cols-3">
            <Column id="pool" title="Disponíveis" subtitle="Pool do clã" ids={columns.pool} />
            <Column id="team" title={`Titulares (${columns.team.length}/${teamSize})`} subtitle={`Modo ${mode}`} ids={columns.team} accent />
            <Column id="reserves" title={`Reservas (${columns.reserves.length}/${reserveSize})`} subtitle="Entram em DQ — só com custo ≤ ao do substituído" ids={columns.reserves} />
          </div>
          <DragOverlay>{dragging && <PlayerChip player={dragging} overlay />}</DragOverlay>
        </DndContext>

        {/* Validador em tempo real */}
        <Card className="mt-4">
          <SectionTitle
            action={
              errors.length === 0 && team.length > 0 ? (
                <Badge className="border-success/30 bg-success/10 text-success">
                  <CheckCircle2 size={12} /> Escalação válida
                </Badge>
              ) : team.length > 0 ? (
                <Badge className="border-danger/40 bg-danger/10 text-danger">
                  <TriangleAlert size={12} /> {errors.length} erro(s)
                </Badge>
              ) : null
            }
          >
            Validador de regras
          </SectionTitle>
          {issues.length === 0 ? (
            <EmptyState
              icon={<BrainCircuit size={28} />}
              title="Arraste jogadores para começar"
              description="O validador verifica saldo, quantidade, custos, reservas e regras semanais automaticamente, a cada movimento."
            />
          ) : (
            <ul className="grid gap-1.5 md:grid-cols-2">
              {issues.map((issue, i) => (
                <li
                  key={i}
                  className={cn(
                    "flex items-start gap-2 rounded-xl px-3 py-2 text-sm",
                    issue.level === "error" && "bg-danger/10 text-danger",
                    issue.level === "warning" && "bg-warning/10 text-warning",
                    issue.level === "ok" && "bg-success/5 text-success/90"
                  )}
                >
                  {issue.level === "error" ? <AlertCircle size={15} className="mt-0.5 shrink-0" /> : issue.level === "warning" ? <TriangleAlert size={15} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={15} className="mt-0.5 shrink-0" />}
                  {issue.message}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

// ————— componentes locais —————

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 text-xs font-medium uppercase tracking-wider text-muted">{label}</p>
      {children}
    </div>
  );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={cn(
        "flex items-center gap-2 rounded-2xl border px-3 py-1.5 text-xs font-medium transition-colors",
        checked ? "border-primary/40 bg-primary/15 text-secondary" : "border-white/5 bg-surface text-muted hover:text-ink"
      )}
    >
      <span className={cn("flex h-4 w-7 items-center rounded-full p-0.5 transition-colors", checked ? "bg-primary" : "bg-edge")}>
        <span className={cn("h-3 w-3 rounded-full bg-white transition-transform", checked && "translate-x-3")} />
      </span>
      {label}
    </button>
  );
}

function EfficiencyRing({ value }: { value: number }) {
  const r = 24;
  const c = 2 * Math.PI * r;
  const tone = value >= 85 ? "#22c55e" : value >= 65 ? "#a855f7" : "#facc15";
  return (
    <div className="relative h-16 w-16 shrink-0" title={`Eficiência estimada: ${value}%`}>
      <svg viewBox="0 0 60 60" className="h-full w-full -rotate-90">
        <circle cx="30" cy="30" r={r} fill="none" stroke="#27272a" strokeWidth="5" />
        <circle
          cx="30" cy="30" r={r} fill="none" stroke={tone} strokeWidth="5" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c - (c * value) / 100}
          style={{ transition: "stroke-dashoffset 0.8s ease" }}
        />
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center text-sm font-extrabold tabular-nums">
        {value}%
        <span className="text-[8px] font-medium uppercase tracking-wider text-faint">efic.</span>
      </span>
    </div>
  );
}

function Column({ id, title, subtitle, ids, accent }: { id: ColumnId; title: string; subtitle: string; ids: string[]; accent?: boolean }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      className={cn(
        "glass min-h-72 p-4 transition-all",
        accent && "ring-glow",
        isOver && "border-secondary/50 bg-primary/10"
      )}
    >
      <p className="text-sm font-bold">{title}</p>
      <p className="mb-3 text-xs text-faint">{subtitle}</p>
      <div className="space-y-2">
        {ids.length === 0 && (
          <p className="rounded-2xl border border-dashed border-edge/60 px-3 py-6 text-center text-xs text-faint">
            Solte jogadores aqui
          </p>
        )}
        {ids.map((pid) => {
          const p = players.find((x) => x.id === pid);
          return p ? <DraggableChip key={pid} player={p} /> : null;
        })}
      </div>
    </div>
  );
}

function DraggableChip({ player }: { player: Player }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: player.id });
  return (
    <div ref={setNodeRef} {...listeners} {...attributes} className={cn(isDragging && "opacity-30")}>
      <PlayerChip player={player} />
    </div>
  );
}

function PlayerChip({ player: p, overlay }: { player: Player; overlay?: boolean }) {
  return (
    <div
      className={cn(
        "flex cursor-grab items-center gap-3 rounded-2xl border border-white/5 bg-card/80 p-2.5 backdrop-blur transition-shadow active:cursor-grabbing",
        overlay && "rotate-2 shadow-2xl shadow-primary/30 ring-1 ring-secondary/50"
      )}
    >
      <Avatar player={p} size={30} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold leading-tight">{p.nickname}</p>
        <p className="text-[11px] leading-tight text-faint">
          {p.mainWeapon} · WR {fmtPct(winRate(p))} · KD {fmtKd(kd(p))}
        </p>
      </div>
      <div className="flex flex-col items-end gap-1">
        <Badge className="border-primary/30 bg-primary/10 tabular-nums text-secondary">{p.cost}</Badge>
        <AvailabilityBadge value={p.availability} />
      </div>
    </div>
  );
}
