import { clanBattles } from "./data";
import { kd, winRate } from "./stats";
import type { Player, RosterInput, RosterOption, RuleIssue, ScoredPlayer } from "./types";

// Regra geral dos elencos: máx. 1 jogador de custo ≥ 70;
// exceção: permitido 2 jogadores de custo exatamente 70.
export function violatesLimiteCaros(team: Player[]): boolean {
  const caros = team.filter((p) => p.cost >= 70);
  if (caros.length <= 1) return false;
  return !(caros.length === 2 && caros.every((p) => p.cost === 70));
}

// ————————————————————————————————————————————————
// Sinergia: pares que já jogaram juntos em CBs vencidas ganham bônus.
// ————————————————————————————————————————————————

const synergyPairs = new Map<string, number>();
for (const cb of clanBattles) {
  if (cb.result !== "win") continue;
  for (let i = 0; i < cb.lineup.length; i++) {
    for (let j = i + 1; j < cb.lineup.length; j++) {
      const key = [cb.lineup[i], cb.lineup[j]].sort().join("|");
      synergyPairs.set(key, (synergyPairs.get(key) ?? 0) + 1);
    }
  }
}

export function pairSynergy(a: string, b: string): number {
  return synergyPairs.get([a, b].sort().join("|")) ?? 0;
}

// ————————————————————————————————————————————————
// Score individual: pondera win rate, KD, elo, consistência,
// presença, DQs e disponibilidade — cada fator gera uma explicação.
// ————————————————————————————————————————————————

const AVAIL_WEIGHT: Record<Player["availability"], number> = {
  confirmado: 1,
  disponivel: 0.92,
  talvez: 0.7,
  nao_respondeu: 0.4,
  ausente: 0,
};

export function scorePlayer(p: Player): ScoredPlayer {
  const wr = winRate(p) / 100;
  const kdNorm = Math.min(kd(p) / 2.2, 1);
  const eloNorm = Math.min(Math.max((p.elo2v2 - 1400) / 1000, 0), 1);
  const dqPenalty = Math.min(p.dqs * 0.04, 0.2);
  const availW = AVAIL_WEIGHT[p.availability];

  const base =
    wr * 0.32 +
    kdNorm * 0.2 +
    eloNorm * 0.16 +
    p.consistency * 0.14 +
    p.attendanceRate * 0.1 +
    (1 - dqPenalty) * 0.08;

  const score = base * (0.6 + 0.4 * availW);

  const reasons: string[] = [];
  if (wr >= 0.68) reasons.push(`Win rate de elite (${(wr * 100).toFixed(0)}%)`);
  else if (wr >= 0.55) reasons.push(`Win rate sólido (${(wr * 100).toFixed(0)}%)`);
  if (kd(p) >= 1.5) reasons.push(`KD dominante (${kd(p).toFixed(2)})`);
  else if (kd(p) >= 1.1) reasons.push(`KD positivo (${kd(p).toFixed(2)})`);
  if (p.consistency >= 0.85) reasons.push("Extremamente consistente entre CBs");
  if (p.attendanceRate >= 0.93) reasons.push(`Presença exemplar (${Math.round(p.attendanceRate * 100)}%)`);
  if (p.dqs === 0) reasons.push("Zero DQs registrados");
  else if (p.dqs >= 3) reasons.push(`⚠ ${p.dqs} DQs — risco de suspensão`);
  if (p.availability === "confirmado") reasons.push("Presença já confirmada");
  if (p.availability === "talvez") reasons.push("⚠ Disponibilidade incerta (talvez)");
  if (p.currentStreak >= 3) reasons.push(`Em série de ${p.currentStreak} vitórias`);
  if (p.currentStreak <= -2) reasons.push(`⚠ Sequência de ${-p.currentStreak} derrotas`);
  if (reasons.length === 0) reasons.push("Perfil equilibrado para o custo");

  return { player: p, score, reasons };
}

function teamSynergy(ids: string[]): number {
  let s = 0;
  for (let i = 0; i < ids.length; i++)
    for (let j = i + 1; j < ids.length; j++) s += pairSynergy(ids[i], ids[j]);
  return s;
}

// ————————————————————————————————————————————————
// Validador de regras — roda em tempo real no builder.
// ————————————————————————————————————————————————

export function validateRoster(
  team: Player[],
  reserves: Player[],
  input: Pick<RosterInput, "saldoCap" | "teamSize" | "reserveSize" | "specialRules">
): RuleIssue[] {
  const issues: RuleIssue[] = [];
  const saldo = team.reduce((s, p) => s + p.cost, 0);

  if (saldo > input.saldoCap)
    issues.push({ level: "error", message: `Saldo estourado: ${saldo}/${input.saldoCap} (excesso de ${saldo - input.saldoCap})` });
  else if (saldo > input.saldoCap - 20)
    issues.push({ level: "warning", message: `Saldo no limite: ${saldo}/${input.saldoCap} — sem margem para trocas` });
  else if (team.length > 0)
    issues.push({ level: "ok", message: `Saldo ok: ${saldo}/${input.saldoCap} (sobram ${input.saldoCap - saldo})` });

  if (team.length < input.teamSize)
    issues.push({ level: "error", message: `Elenco incompleto: ${team.length}/${input.teamSize} titulares` });
  else if (team.length > input.teamSize)
    issues.push({ level: "error", message: `Titulares em excesso: ${team.length}/${input.teamSize}` });
  else issues.push({ level: "ok", message: `Titulares completos (${input.teamSize})` });

  if (reserves.length < input.reserveSize)
    issues.push({ level: "warning", message: `Reservas insuficientes: ${reserves.length}/${input.reserveSize} — nesta temporada, reservas = nº de titulares` });
  else issues.push({ level: "ok", message: `Reservas ok (${reserves.length}/${input.reserveSize})` });

  const { limiteCaros, maxDqsPerPlayer, allowMaybe } = input.specialRules;
  if (limiteCaros) {
    const caros = team.filter((p) => p.cost >= 70);
    if (violatesLimiteCaros(team))
      issues.push({
        level: "error",
        message: `Regra do Coliseu: máx. 1 jogador de custo ≥ 70 (exceção: 2 de exatamente 70) — há ${caros.length} (${caros.map((p) => `${p.nickname} ${p.cost}`).join(", ")})`,
      });
    else if (caros.length === 2)
      issues.push({ level: "ok", message: "Exceção aplicada: 2 jogadores de custo exatamente 70" });
  }

  // Reserva só entra com custo igual ou menor ao do substituído —
  // reserva mais cara que todos os titulares nunca poderá entrar.
  if (team.length > 0) {
    const maxTitular = Math.max(...team.map((p) => p.cost));
    for (const r of reserves)
      if (r.cost > maxTitular)
        issues.push({
          level: "warning",
          message: `${r.nickname} (custo ${r.cost}) não pode substituir ninguém — reserva só entra com custo ≤ ao do substituído (maior titular: ${maxTitular})`,
        });
  }
  if (maxDqsPerPlayer !== null) {
    for (const p of team)
      if (p.dqs > maxDqsPerPlayer)
        issues.push({ level: "error", message: `${p.nickname} tem ${p.dqs} DQs (máx. ${maxDqsPerPlayer} pela regra da semana)` });
  }
  for (const p of team) {
    if (p.role === "banido") issues.push({ level: "error", message: `${p.nickname} está banido e não pode ser escalado` });
    if (p.availability === "ausente") issues.push({ level: "error", message: `${p.nickname} está ausente` });
    if (p.availability === "talvez" && !allowMaybe)
      issues.push({ level: "error", message: `${p.nickname} marcou "talvez" e a regra atual exige confirmação` });
    else if (p.availability === "talvez")
      issues.push({ level: "warning", message: `${p.nickname} ainda não confirmou (talvez)` });
    if (p.availability === "nao_respondeu")
      issues.push({ level: "warning", message: `${p.nickname} não respondeu a convocação` });
  }

  const dup = new Set<string>();
  for (const p of [...team, ...reserves]) {
    if (dup.has(p.id)) issues.push({ level: "error", message: `${p.nickname} aparece duas vezes na escalação` });
    dup.add(p.id);
  }

  return issues;
}

// ————————————————————————————————————————————————
// Gerador: busca combinatória exata sobre o pool elegível.
// Eficiência = score do time / teto teórico (melhores N ignorando saldo).
// ————————————————————————————————————————————————

function* combinations<T>(arr: T[], k: number): Generator<T[]> {
  const n = arr.length;
  if (k > n) return;
  const idx = Array.from({ length: k }, (_, i) => i);
  while (true) {
    yield idx.map((i) => arr[i]);
    let i = k - 1;
    while (i >= 0 && idx[i] === n - k + i) i--;
    if (i < 0) return;
    idx[i]++;
    for (let j = i + 1; j < k; j++) idx[j] = idx[j - 1] + 1;
  }
}

export function generateRosters(pool: Player[], input: RosterInput, topN = 4): RosterOption[] {
  const { specialRules } = input;
  const eligible = pool.filter((p) => {
    if (p.role === "banido") return false;
    if (specialRules.excludedPlayerIds.includes(p.id)) return false;
    if (p.availability === "ausente") return false;
    if (p.availability === "talvez" && !specialRules.allowMaybe) return false;
    if (p.availability === "nao_respondeu" && !specialRules.allowMaybe) return false;
    if (specialRules.maxDqsPerPlayer !== null && p.dqs > specialRules.maxDqsPerPlayer) return false;
    return true;
  });

  const scored = new Map(eligible.map((p) => [p.id, scorePlayer(p)]));

  // teto teórico: melhores teamSize por score puro, ignorando restrições
  const ceiling = [...scored.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, input.teamSize)
    .reduce((s, x) => s + x.score, 0) * 1.12; // margem p/ sinergia máxima

  const required = new Set(specialRules.requiredPlayerIds);
  const results: { option: Omit<RosterOption, "label">; raw: number }[] = [];

  for (const combo of combinations(eligible, input.teamSize)) {
    if (required.size > 0 && ![...required].every((id) => combo.some((p) => p.id === id))) continue;
    const saldo = combo.reduce((s, p) => s + p.cost, 0);
    if (saldo > input.saldoCap) continue;
    if (specialRules.limiteCaros && violatesLimiteCaros(combo)) continue;

    const base = combo.reduce((s, p) => s + (scored.get(p.id)?.score ?? 0), 0);
    const syn = teamSynergy(combo.map((p) => p.id));
    const synBonus = Math.min(syn * 0.035, 0.28);
    const budgetBonus = ((input.saldoCap - saldo) / input.saldoCap) * 0.06; // custo-benefício
    const total = base * (1 + synBonus) + budgetBonus;

    results.push({
      raw: total,
      option: {
        players: combo,
        reserves: [],
        saldo,
        efficiency: ceiling <= 0 ? 0 : Math.min(99, Math.round((total / ceiling) * 100)),
        avgWinRate: combo.reduce((s, p) => s + winRate(p), 0) / combo.length,
        avgKd: combo.reduce((s, p) => s + kd(p), 0) / combo.length,
        synergyBonus: syn,
        explanation: combo
          .map((p) => scored.get(p.id)!)
          .sort((a, b) => b.score - a.score),
      },
    });
  }

  results.sort((a, b) => b.raw - a.raw);

  const top = results.slice(0, topN).map((r, i) => {
    const chosen = new Set(r.option.players.map((p) => p.id));
    const remainingBudget = input.saldoCap - r.option.saldo;
    // reserva só entra com custo ≤ ao do substituído; acima do maior titular nunca entra
    const maxTitular = Math.max(...r.option.players.map((p) => p.cost));
    const reserves = eligible
      .filter((p) => !chosen.has(p.id) && p.cost <= maxTitular)
      .sort((a, b) => {
        // reserva ideal: maior score que ainda caiba numa troca típica
        const sa = (scored.get(a.id)?.score ?? 0) + (a.availability === "confirmado" ? 0.05 : 0);
        const sb = (scored.get(b.id)?.score ?? 0) + (b.availability === "confirmado" ? 0.05 : 0);
        return sb - sa;
      })
      .slice(0, input.reserveSize);
    void remainingBudget;
    return {
      ...r.option,
      reserves,
      label: `Equipe ${String.fromCharCode(65 + i)}`,
    };
  });

  return top;
}
