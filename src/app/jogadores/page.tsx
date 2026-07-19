"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpDown, Search, UserPlus } from "lucide-react";
import { AvailabilityBadge, Avatar, Badge, Card, EmptyState, PageHeader, RoleBadge, Tip, WeaponTag, cn } from "@/components/ui";
import { players } from "@/lib/data";
import { fmtKd, fmtPct, kd, winRate } from "@/lib/stats";
import type { Availability, Player, PlayerRole } from "@/lib/types";

type SortKey = "nickname" | "elo1v1" | "elo2v2" | "cost" | "winRate" | "kd" | "dqs" | "cbs";

const SORTERS: Record<SortKey, (a: Player, b: Player) => number> = {
  nickname: (a, b) => a.nickname.localeCompare(b.nickname),
  elo1v1: (a, b) => b.elo1v1 - a.elo1v1,
  elo2v2: (a, b) => b.elo2v2 - a.elo2v2,
  cost: (a, b) => b.cost - a.cost,
  winRate: (a, b) => winRate(b) - winRate(a),
  kd: (a, b) => kd(b) - kd(a),
  dqs: (a, b) => b.dqs - a.dqs,
  cbs: (a, b) => b.cbs - a.cbs,
};

export default function PlayersPage() {
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<PlayerRole | "todos">("todos");
  const [avail, setAvail] = useState<Availability | "todas">("todas");
  const [sort, setSort] = useState<SortKey>("elo2v2");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return players
      .filter((p) => (role === "todos" ? true : p.role === role))
      .filter((p) => (avail === "todas" ? true : p.availability === avail))
      .filter(
        (p) =>
          !q ||
          p.nickname.toLowerCase().includes(q) ||
          p.discord.toLowerCase().includes(q) ||
          p.mainWeapon.toLowerCase().includes(q) ||
          p.brawlhallaId.includes(q)
      )
      .sort(SORTERS[sort]);
  }, [query, role, avail, sort]);

  return (
    <div>
      <PageHeader
        title="Jogadores"
        subtitle={`${players.length} membros · ${players.filter((p) => p.role === "titular").length} titulares · ${players.filter((p) => p.role === "reserva").length} reservas`}
        action={
          <button className="flex items-center gap-2 rounded-2xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/30 transition-colors hover:bg-primary-hover">
            <UserPlus size={16} /> Adicionar jogador
          </button>
        }
      />

      {/* Filtros */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="flex min-w-56 flex-1 items-center gap-2 rounded-2xl border border-white/5 bg-surface px-3 py-2 text-sm sm:max-w-xs">
          <Search size={14} className="text-faint" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nick, Discord, arma…"
            className="w-full bg-transparent placeholder:text-faint focus:outline-none"
          />
        </div>
        <FilterGroup
          value={role}
          onChange={(v) => setRole(v as PlayerRole | "todos")}
          options={[
            ["todos", "Todos"],
            ["titular", "Titulares"],
            ["reserva", "Reservas"],
            ["banido", "Banidos"],
          ]}
        />
        <FilterGroup
          value={avail}
          onChange={(v) => setAvail(v as Availability | "todas")}
          options={[
            ["todas", "Qualquer disp."],
            ["confirmado", "Confirmado"],
            ["disponivel", "Disponível"],
            ["talvez", "Talvez"],
            ["ausente", "Ausente"],
            ["nao_respondeu", "Sem resposta"],
          ]}
        />
      </div>

      <Card className="!p-0">
        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon="🔍"
              title="Nenhum jogador encontrado"
              description="Ajuste a busca ou os filtros para encontrar membros do clã."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-sm">
              <thead>
                <tr className="border-b border-white/5 text-left text-xs uppercase tracking-wider text-faint">
                  <Th onClick={() => setSort("nickname")} active={sort === "nickname"}>Jogador</Th>
                  <Th onClick={() => setSort("cost")} active={sort === "cost"}>Custo</Th>
                  <Th onClick={() => setSort("elo1v1")} active={sort === "elo1v1"}>Elo 1v1</Th>
                  <Th onClick={() => setSort("elo2v2")} active={sort === "elo2v2"}>Elo 2v2</Th>
                  <th className="px-4 py-3 font-semibold">Armas</th>
                  <Th onClick={() => setSort("winRate")} active={sort === "winRate"}>WR</Th>
                  <Th onClick={() => setSort("kd")} active={sort === "kd"}>KD</Th>
                  <Th onClick={() => setSort("cbs")} active={sort === "cbs"}>CBs</Th>
                  <Th onClick={() => setSort("dqs")} active={sort === "dqs"}>DQs</Th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Disponibilidade</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id} className="group border-b border-white/5 transition-colors last:border-0 hover:bg-white/[0.03]">
                    <td className="px-4 py-3">
                      <Link href={`/jogadores/${p.id}`} className="flex items-center gap-3">
                        <Avatar player={p} size={34} />
                        <div>
                          <p className="font-semibold group-hover:text-secondary">{p.nickname}</p>
                          <p className="text-xs text-faint">{p.discord}</p>
                        </div>
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className="border-primary/30 bg-primary/10 font-bold tabular-nums text-secondary">{p.cost}</Badge>
                    </td>
                    <td className="px-4 py-3 font-medium tabular-nums">{p.elo1v1}</td>
                    <td className="px-4 py-3 font-medium tabular-nums">{p.elo2v2}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5">
                        <WeaponTag name={p.mainWeapon} />
                        <span className="hidden xl:inline-flex"><WeaponTag name={p.secondaryWeapon} /></span>
                      </div>
                    </td>
                    <td
                      className={cn(
                        "px-4 py-3 font-semibold tabular-nums",
                        p.wins + p.losses === 0 ? "text-faint" : winRate(p) >= 60 ? "text-success" : winRate(p) < 45 ? "text-danger" : ""
                      )}
                    >
                      {p.wins + p.losses === 0 ? "—" : fmtPct(winRate(p))}
                    </td>
                    <td className="px-4 py-3 tabular-nums">{p.stocksTaken + p.stocksLost === 0 ? "—" : fmtKd(kd(p))}</td>
                    <td className="px-4 py-3 tabular-nums text-muted">{p.cbs}</td>
                    <td className="px-4 py-3">
                      <Tip label={p.dqs === 0 ? "Nenhuma desqualificação" : `${p.dqs} DQs acumulados na carreira`}>
                        <span className={cn("font-semibold tabular-nums", p.dqs === 0 ? "text-success" : p.dqs >= 3 ? "text-danger" : "text-warning")}>{p.dqs}</span>
                      </Tip>
                    </td>
                    <td className="px-4 py-3"><RoleBadge role={p.role} /></td>
                    <td className="px-4 py-3"><AvailabilityBadge value={p.availability} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <p className="mt-3 text-xs text-faint">Clique em um cabeçalho para ordenar · Clique no jogador para abrir o perfil completo.</p>
    </div>
  );
}

function Th({ children, onClick, active }: { children: React.ReactNode; onClick: () => void; active: boolean }) {
  return (
    <th className="px-4 py-3 font-semibold">
      <button onClick={onClick} className={cn("flex items-center gap-1 uppercase tracking-wider transition-colors hover:text-ink", active && "text-secondary")}>
        {children}
        <ArrowUpDown size={11} className={active ? "opacity-100" : "opacity-40"} />
      </button>
    </th>
  );
}

function FilterGroup({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <div className="flex flex-wrap gap-1 rounded-2xl border border-white/5 bg-surface p-1">
      {options.map(([v, label]) => (
        <button
          key={v}
          onClick={() => onChange(v)}
          className={cn(
            "rounded-xl px-2.5 py-1.5 text-xs font-medium transition-colors",
            value === v ? "bg-primary text-white shadow" : "text-muted hover:bg-white/5 hover:text-ink"
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
