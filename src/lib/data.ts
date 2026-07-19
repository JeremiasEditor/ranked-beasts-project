import type {
  Announcement,
  AppNotification,
  Availability,
  CalendarEvent,
  Clan,
  ClanBattle,
  Cost,
  CostChange,
  MatchSummary,
  Player,
  PlayerRole,
  Season,
  Tournament,
  Weapon,
} from "./types";

// PRNG determinístico — mantém SSR e cliente idênticos
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const OPPONENTS = ["Void Reapers", "Iron Wolves", "Crimson Fangs", "Night Owls", "Storm Blades"];
const MAPS = ["Thundergard", "Mammoth Fortress", "Kings Pass", "Blackguard Keep", "Twilight Grove", "Brawlhaven"];

function genEloHistory(seed: number, baseElo: number, trend: number) {
  const rand = mulberry32(seed);
  const weeks = 16;
  const out: Player["eloHistory"] = [];
  let elo = baseElo - trend * weeks;
  let wr = 50 + (rand() - 0.5) * 10;
  for (let i = 0; i < weeks; i++) {
    elo += trend + (rand() - 0.5) * 40;
    wr = Math.min(85, Math.max(25, wr + (rand() - 0.5) * 8 + trend / 10));
    const week = new Date(2026, 2, 30 + i * 7); // semanas desde 30/mar/2026
    out.push({
      week: `${String(week.getDate()).padStart(2, "0")}/${String(week.getMonth() + 1).padStart(2, "0")}`,
      elo2v2: Math.round(elo),
      winRate: Math.round(wr),
    });
  }
  return out;
}

function genMatches(seed: number, nickname: string, winBias: number): MatchSummary[] {
  const rand = mulberry32(seed * 7 + 13);
  const out: MatchSummary[] = [];
  for (let i = 0; i < 8; i++) {
    const win = rand() < winBias;
    const taken = win ? 2 + Math.floor(rand() * 2) : Math.floor(rand() * 2);
    const lost = win ? Math.floor(rand() * 2) : 2 + Math.floor(rand() * 2);
    const d = new Date(2026, 6, 17 - i * 4);
    out.push({
      id: `${nickname}-m${i}`,
      date: d.toISOString().slice(0, 10),
      opponent: OPPONENTS[Math.floor(rand() * OPPONENTS.length)],
      opponentPlayer: ["Zylo", "Karn", "Vex", "Rooka", "Dax", "Milo"][Math.floor(rand() * 6)],
      mode: rand() < 0.6 ? "2v2" : "3v3",
      result: win ? "win" : "loss",
      score: win ? "3-" + Math.floor(rand() * 3) : Math.floor(rand() * 3) + "-3",
      stocksTaken: taken,
      stocksLost: lost,
      mvp: win && rand() < 0.3,
    });
  }
  return out;
}

interface Seed {
  nickname: string;
  cost: Cost;
  elo1v1: number;
  elo2v2: number;
  main: Weapon;
  sec: Weapon;
  role: PlayerRole;
  availability: Availability;
  wins: number;
  losses: number;
  dqs: number;
  cbs: number;
  tournaments: number;
  stocksTaken: number;
  stocksLost: number;
  bestWS: number;
  worstLS: number;
  streak: number;
  consistency: number;
  attendance: number;
  mvps: number;
  joined: string;
  color: string;
  trend: number; // tendência de elo por semana (evolução/queda)
  notes: string;
}

const seeds: Seed[] = [
  { nickname: "Ayuto", cost: 110, elo1v1: 2410, elo2v2: 2290, main: "Katars", sec: "Sword", role: "titular", availability: "confirmado", wins: 74, losses: 22, dqs: 1, cbs: 48, tournaments: 12, stocksTaken: 214, stocksLost: 118, bestWS: 14, worstLS: 3, streak: 6, consistency: 0.92, attendance: 0.96, mvps: 15, joined: "2024-03-12", color: "#7c3aed", trend: 9, notes: "Capitão em jogo. Prioridade em 2v2 com Kitui." },
  { nickname: "Kitui", cost: 90, elo1v1: 2260, elo2v2: 2205, main: "Spear", sec: "Gauntlets", role: "titular", availability: "confirmado", wins: 63, losses: 25, dqs: 0, cbs: 45, tournaments: 9, stocksTaken: 186, stocksLost: 121, bestWS: 11, worstLS: 2, streak: 4, consistency: 0.88, attendance: 0.93, mvps: 11, joined: "2024-05-02", color: "#0891b2", trend: 7, notes: "Dupla fixa com Ayuto. Zero DQs desde que entrou." },
  { nickname: "Kitsune", cost: 80, elo1v1: 2150, elo2v2: 2110, main: "Scythe", sec: "Bow", role: "titular", availability: "disponivel", wins: 55, losses: 27, dqs: 2, cbs: 41, tournaments: 8, stocksTaken: 160, stocksLost: 118, bestWS: 9, worstLS: 4, streak: 2, consistency: 0.81, attendance: 0.9, mvps: 8, joined: "2024-06-20", color: "#ec4899", trend: 5, notes: "Melhor scythe do clã. Evita mapas pequenos." },
  { nickname: "HGBR", cost: 80, elo1v1: 2190, elo2v2: 2085, main: "Greatsword", sec: "Hammer", role: "titular", availability: "disponivel", wins: 52, losses: 28, dqs: 3, cbs: 44, tournaments: 10, stocksTaken: 155, stocksLost: 124, bestWS: 8, worstLS: 5, streak: -1, consistency: 0.77, attendance: 0.87, mvps: 7, joined: "2024-04-08", color: "#b45309", trend: 3, notes: "Forte em mapa grande. Cuidado com horário — trabalha até 20h." },
  { nickname: "Obo", cost: 70, elo1v1: 2040, elo2v2: 1990, main: "Blasters", sec: "Cannon", role: "titular", availability: "confirmado", wins: 46, losses: 30, dqs: 1, cbs: 38, tournaments: 6, stocksTaken: 138, stocksLost: 122, bestWS: 7, worstLS: 4, streak: 3, consistency: 0.84, attendance: 0.95, mvps: 5, joined: "2024-09-15", color: "#059669", trend: 6, notes: "Mais consistente do custo 70. Sempre responde rápido." },
  { nickname: "Hellsing", cost: 70, elo1v1: 2075, elo2v2: 1965, main: "Axe", sec: "Rocket Lance", role: "titular", availability: "talvez", wins: 44, losses: 32, dqs: 4, cbs: 40, tournaments: 7, stocksTaken: 141, stocksLost: 130, bestWS: 8, worstLS: 6, streak: 1, consistency: 0.72, attendance: 0.78, mvps: 6, joined: "2024-07-01", color: "#a855f7", trend: 1, notes: "Talento alto, presença irregular. Confirmar até quinta." },
  { nickname: "Shabu", cost: 60, elo1v1: 1960, elo2v2: 1920, main: "Sword", sec: "Katars", role: "titular", availability: "disponivel", wins: 40, losses: 30, dqs: 2, cbs: 35, tournaments: 5, stocksTaken: 121, stocksLost: 109, bestWS: 6, worstLS: 4, streak: 2, consistency: 0.8, attendance: 0.89, mvps: 4, joined: "2025-01-10", color: "#0891b2", trend: 8, notes: "Em plena evolução — subiu 2 custos em 4 meses." },
  { nickname: "Consagrado", cost: 60, elo1v1: 1935, elo2v2: 1890, main: "Hammer", sec: "Spear", role: "titular", availability: "disponivel", wins: 38, losses: 31, dqs: 1, cbs: 36, tournaments: 6, stocksTaken: 118, stocksLost: 112, bestWS: 7, worstLS: 3, streak: -2, consistency: 0.79, attendance: 0.91, mvps: 4, joined: "2024-11-22", color: "#b45309", trend: 2, notes: "Clutch player. Melhor em BO3 apertado." },
  { nickname: "Nyx", cost: 50, elo1v1: 1840, elo2v2: 1815, main: "Bow", sec: "Orb", role: "reserva", availability: "confirmado", wins: 30, losses: 26, dqs: 0, cbs: 24, tournaments: 3, stocksTaken: 92, stocksLost: 88, bestWS: 5, worstLS: 3, streak: 3, consistency: 0.86, attendance: 0.97, mvps: 2, joined: "2025-03-05", color: "#ec4899", trend: 7, notes: "Reserva mais confiável. Nunca faltou a uma convocação." },
  { nickname: "Draken", cost: 50, elo1v1: 1870, elo2v2: 1790, main: "Rocket Lance", sec: "Axe", role: "reserva", availability: "talvez", wins: 28, losses: 27, dqs: 3, cbs: 26, tournaments: 4, stocksTaken: 89, stocksLost: 93, bestWS: 5, worstLS: 5, streak: -1, consistency: 0.68, attendance: 0.74, mvps: 2, joined: "2025-02-14", color: "#7c3aed", trend: -2, notes: "Rendimento caiu na última temporada. Conversar sobre foco." },
  { nickname: "Zephyr", cost: 40, elo1v1: 1750, elo2v2: 1720, main: "Battle Boots", sec: "Chakram", role: "reserva", availability: "disponivel", wins: 22, losses: 20, dqs: 1, cbs: 18, tournaments: 2, stocksTaken: 66, stocksLost: 64, bestWS: 4, worstLS: 3, streak: 1, consistency: 0.75, attendance: 0.85, mvps: 1, joined: "2025-06-30", color: "#059669", trend: 6, notes: "Promessa. Treinar 2v2 com Shabu." },
  { nickname: "Mortis", cost: 30, elo1v1: 1640, elo2v2: 1605, main: "Cannon", sec: "Blasters", role: "reserva", availability: "ausente", wins: 15, losses: 18, dqs: 2, cbs: 12, tournaments: 1, stocksTaken: 44, stocksLost: 52, bestWS: 3, worstLS: 4, streak: -3, consistency: 0.62, attendance: 0.66, mvps: 0, joined: "2025-09-18", color: "#a855f7", trend: 3, notes: "Viajando até 28/07. Volta na próxima temporada." },
  { nickname: "Lumen", cost: 30, elo1v1: 1660, elo2v2: 1630, main: "Orb", sec: "Sword", role: "reserva", availability: "nao_respondeu", wins: 16, losses: 16, dqs: 0, cbs: 13, tournaments: 1, stocksTaken: 48, stocksLost: 47, bestWS: 4, worstLS: 2, streak: 2, consistency: 0.78, attendance: 0.8, mvps: 1, joined: "2025-08-04", color: "#0891b2", trend: 5, notes: "Cobrar disponibilidade no Discord." },
  { nickname: "Grimm", cost: 20, elo1v1: 1520, elo2v2: 1490, main: "Gauntlets", sec: "Scythe", role: "banido", availability: "ausente", wins: 10, losses: 19, dqs: 6, cbs: 14, tournaments: 0, stocksTaken: 33, stocksLost: 55, bestWS: 2, worstLS: 6, streak: -4, consistency: 0.5, attendance: 0.45, mvps: 0, joined: "2025-05-12", color: "#ef4444", trend: -4, notes: "Banido por 6 DQs na temporada. Revisão em agosto." },
];

function genCostHistory(seed: Seed, i: number): CostChange[] {
  const ladder: Cost[] = [20, 30, 40, 50, 60, 70, 80, 90, 110];
  const idx = ladder.indexOf(seed.cost);
  const hist: CostChange[] = [];
  const steps = Math.min(3, idx);
  for (let s = steps; s > 0; s--) {
    const d = new Date(2026, 6 - s * 2, 5 + i);
    hist.push({
      date: d.toISOString().slice(0, 10),
      from: ladder[Math.max(0, idx - s)],
      to: ladder[Math.max(0, idx - s + 1)],
      reason: s === 1 ? "Reavaliação mensal — desempenho acima do custo" : "Ajuste de temporada",
    });
  }
  if (seed.trend < 0 && idx < ladder.length - 1) {
    hist.push({
      date: "2026-06-14",
      from: ladder[Math.min(ladder.length - 1, idx + 1)],
      to: ladder[idx],
      reason: "Queda de rendimento na Temporada 7",
    });
  }
  return hist;
}

export const players: Player[] = seeds.map((s, i) => ({
  id: s.nickname.toLowerCase(),
  nickname: s.nickname,
  discord: `${s.nickname.toLowerCase()}#${1000 + i * 137}`,
  steam: `steam/${s.nickname.toLowerCase()}_bh`,
  brawlhallaId: String(20155000 + i * 4211),
  avatarColor: s.color,
  elo1v1: s.elo1v1,
  elo2v2: s.elo2v2,
  mainWeapon: s.main,
  secondaryWeapon: s.sec,
  cost: s.cost,
  role: s.role,
  availability: s.availability,
  notes: s.notes,
  leaderComments: [
    { date: "2026-07-10", author: "Ayuto (Líder)", text: s.notes },
    ...(s.trend > 6
      ? [{ date: "2026-06-28", author: "Ayuto (Líder)", text: "Evolução clara nas últimas semanas — considerar aumento de custo." }]
      : []),
  ],
  dqs: s.dqs,
  cbs: s.cbs,
  tournaments: s.tournaments,
  wins: s.wins,
  losses: s.losses,
  stocksTaken: s.stocksTaken,
  stocksLost: s.stocksLost,
  bestWinStreak: s.bestWS,
  worstLoseStreak: s.worstLS,
  currentStreak: s.streak,
  joinedAt: s.joined,
  consistency: s.consistency,
  attendanceRate: s.attendance,
  costHistory: genCostHistory(s, i),
  eloHistory: genEloHistory(i + 1, s.elo2v2, s.trend),
  recentMatches: genMatches(i + 1, s.nickname, s.wins / (s.wins + s.losses)),
  seasonStats: [
    { seasonId: "s6", wins: Math.round(s.wins * 0.45), losses: Math.round(s.losses * 0.5), dqs: Math.min(s.dqs, 2), mvps: Math.round(s.mvps * 0.4), avgCost: s.cost },
    { seasonId: "s7", wins: Math.round(s.wins * 0.55), losses: Math.round(s.losses * 0.5), dqs: Math.max(0, s.dqs - 2), mvps: Math.round(s.mvps * 0.6), avgCost: s.cost },
  ],
  mvps: s.mvps,
}));

export const clans: Clan[] = [
  { id: "rb", name: "Ranked Beasts", tag: "RB", color: "#7c3aed", logoEmoji: "🐺", leader: "Ayuto", coLeader: "Kitui", playerIds: players.map((p) => p.id), points: 1840, wins: 31, losses: 9, isOurs: true },
  { id: "vr", name: "Void Reapers", tag: "VOID", color: "#0891b2", logoEmoji: "💀", leader: "Zylo", coLeader: "Karn", playerIds: [], points: 1765, wins: 28, losses: 12 },
  { id: "iw", name: "Iron Wolves", tag: "IRON", color: "#b45309", logoEmoji: "⚔️", leader: "Vex", coLeader: "Rooka", playerIds: [], points: 1690, wins: 26, losses: 14 },
  { id: "cf", name: "Crimson Fangs", tag: "CRIM", color: "#ec4899", logoEmoji: "🔥", leader: "Dax", coLeader: "Milo", playerIds: [], points: 1580, wins: 22, losses: 18 },
  { id: "no", name: "Night Owls", tag: "OWL", color: "#059669", logoEmoji: "🦉", leader: "Hoot", coLeader: "Talon", playerIds: [], points: 1495, wins: 19, losses: 21 },
  { id: "sb", name: "Storm Blades", tag: "STRM", color: "#a855f7", logoEmoji: "⚡", leader: "Raiden", coLeader: "Volt", playerIds: [], points: 1410, wins: 16, losses: 24 },
];

export const seasons: Season[] = [
  {
    id: "s7",
    name: "Temporada 7 — Inverno 2026",
    startDate: "2026-06-01",
    endDate: "2026-08-31",
    status: "ativa",
    rules: ["Saldo semanal: 300", "Máx. 1 jogador custo ≥ 90 por elenco", "2 reservas obrigatórias", "DQ acima de 3 na temporada = suspensão de 1 CB"],
    standings: [
      { clanId: "rb", points: 1840, wins: 31, losses: 9 },
      { clanId: "vr", points: 1765, wins: 28, losses: 12 },
      { clanId: "iw", points: 1690, wins: 26, losses: 14 },
      { clanId: "cf", points: 1580, wins: 22, losses: 18 },
      { clanId: "no", points: 1495, wins: 19, losses: 21 },
      { clanId: "sb", points: 1410, wins: 16, losses: 24 },
    ],
  },
  {
    id: "s6",
    name: "Temporada 6 — Outono 2026",
    startDate: "2026-03-01",
    endDate: "2026-05-31",
    status: "finalizada",
    rules: ["Saldo semanal: 280", "Sem restrição de custo alto", "1 reserva obrigatória"],
    standings: [
      { clanId: "vr", points: 1720, wins: 29, losses: 11 },
      { clanId: "rb", points: 1698, wins: 27, losses: 13 },
      { clanId: "iw", points: 1600, wins: 24, losses: 16 },
      { clanId: "cf", points: 1510, wins: 21, losses: 19 },
      { clanId: "no", points: 1420, wins: 17, losses: 23 },
      { clanId: "sb", points: 1350, wins: 14, losses: 26 },
    ],
  },
  {
    id: "s8",
    name: "Temporada 8 — Primavera 2026",
    startDate: "2026-09-07",
    endDate: "2026-11-30",
    status: "planejada",
    rules: ["Saldo semanal: 320 (proposta)", "Máx. 2 jogadores custo ≥ 80"],
    standings: [],
  },
];

export const clanBattles: ClanBattle[] = [
  { id: "cb-next", seasonId: "s7", date: "2026-07-25", time: "20:00", mode: "3v3", saldo: 220, map: "Thundergard", opponentClanId: "vr", result: "pending", lineup: [], reserves: [], notes: "CB decisiva pela liderança. Void vem de 5 vitórias seguidas." },
  { id: "cb-12", seasonId: "s7", date: "2026-07-18", time: "20:00", mode: "2v2", saldo: 180, map: "Kings Pass", opponentClanId: "iw", result: "win", score: "5-2", replayCode: "RB-7F2K9", lineup: ["ayuto", "kitui", "obo", "shabu"], reserves: ["nyx"], mvpPlayerId: "ayuto", notes: "Dupla Ayuto/Kitui fechou 3-0 nas séries." },
  { id: "cb-11", seasonId: "s7", date: "2026-07-11", time: "20:30", mode: "3v3", saldo: 240, map: "Mammoth Fortress", opponentClanId: "cf", result: "win", score: "4-3", replayCode: "RB-7D1M4", lineup: ["ayuto", "kitsune", "hgbr", "consagrado"], reserves: ["nyx", "zephyr"], mvpPlayerId: "kitsune", notes: "Virada no game 7. Consagrado clutch 1v2." },
  { id: "cb-10", seasonId: "s7", date: "2026-07-04", time: "20:00", mode: "4v4", saldo: 300, map: "Blackguard Keep", opponentClanId: "no", result: "loss", score: "3-4", replayCode: "RB-7C8Q2", lineup: ["kitui", "kitsune", "hellsing", "shabu", "obo"], reserves: ["draken"], notes: "Hellsing DQ no game 2 pesou. Rever regras de pontualidade." },
  { id: "cb-09", seasonId: "s7", date: "2026-06-27", time: "21:00", mode: "2v2", saldo: 160, map: "Twilight Grove", opponentClanId: "sb", result: "win", score: "5-0", replayCode: "RB-7B3X8", lineup: ["ayuto", "kitui", "shabu", "consagrado"], reserves: ["nyx"], mvpPlayerId: "kitui", notes: "Domínio total. Storm Blades sem resposta." },
  { id: "cb-08", seasonId: "s7", date: "2026-06-20", time: "20:00", mode: "3v3", saldo: 220, map: "Brawlhaven", opponentClanId: "vr", result: "loss", score: "2-4", replayCode: "RB-7A9L5", lineup: ["ayuto", "hgbr", "obo", "hellsing"], reserves: ["zephyr"], notes: "Void puniu nossa falta de sinergia no trio 2." },
  { id: "cb-07", seasonId: "s7", date: "2026-06-13", time: "20:00", mode: "Mista", saldo: 260, map: "Kings Pass", opponentClanId: "iw", result: "win", score: "4-2", replayCode: "RB-798T1", lineup: ["ayuto", "kitui", "kitsune", "obo", "shabu"], reserves: ["nyx", "lumen"], mvpPlayerId: "ayuto" },
];

export const tournaments: Tournament[] = [
  { id: "t1", name: "Copa Coliseu BR — Julho", date: "2026-07-27", format: "BO3 — Dupla eliminação", placement: "—", roster: ["ayuto", "kitui", "kitsune", "hgbr"], status: "inscrito" },
  { id: "t2", name: "Brawl Arena Sul-Americana", date: "2026-07-06", format: "BO5 — Suíço", placement: "2º lugar", prize: "R$ 1.200", roster: ["ayuto", "kitui", "kitsune", "obo"], status: "finalizado" },
  { id: "t3", name: "Clash of Clans BH — Junho", date: "2026-06-15", format: "BO3 — Eliminação simples", placement: "1º lugar", prize: "R$ 800", roster: ["ayuto", "kitui", "hgbr", "shabu"], status: "finalizado" },
  { id: "t4", name: "Midseason Invitational", date: "2026-05-24", format: "BO5 — Round robin", placement: "3º lugar", prize: "R$ 400", roster: ["ayuto", "kitsune", "hellsing", "consagrado"], status: "finalizado" },
];

export const calendarEvents: CalendarEvent[] = [
  { id: "e1", date: "2026-07-20", time: "20:00", kind: "treino", title: "Treino 3v3 — foco em Thundergard", description: "Simular composições contra Void Reapers" },
  { id: "e2", date: "2026-07-21", time: "21:00", kind: "reuniao", title: "Reunião de líderes", description: "Definir elenco da CB e revisar custos" },
  { id: "e3", date: "2026-07-22", time: "20:00", kind: "treino", title: "Scrim vs Iron Wolves", description: "BO5 amistoso" },
  { id: "e4", date: "2026-07-23", time: "20:30", kind: "ct", title: "CT — Clan Training interno", description: "Titulares vs Reservas" },
  { id: "e5", date: "2026-07-25", time: "20:00", kind: "cb", title: "CB vs Void Reapers", description: "3v3 · Saldo 220 · Thundergard" },
  { id: "e6", date: "2026-07-27", time: "19:00", kind: "evento", title: "Copa Coliseu BR — Julho", description: "Check-in 18h30" },
  { id: "e7", date: "2026-07-29", time: "20:00", kind: "treino", title: "VOD review da CB", description: "Análise de replays com o elenco" },
  { id: "e8", date: "2026-08-01", time: "20:00", kind: "cb", title: "CB vs Crimson Fangs", description: "Modo e saldo a confirmar" },
  { id: "e9", date: "2026-08-04", time: "21:00", kind: "reuniao", title: "Fechamento do mês", description: "Reavaliação de custos de agosto" },
];

export const announcements: Announcement[] = [
  { id: "a1", date: "2026-07-18", author: "Ayuto", title: "Vitória sobre Iron Wolves — 5-2", body: "Lideramos a Temporada 7 com 4 pontos de vantagem. Foco total na Void sábado.", pinned: true },
  { id: "a2", date: "2026-07-16", author: "Kitui", title: "Disponibilidade para sábado", body: "Confirmem presença até quinta 22h. Quem não responder entra como 'não respondeu' e perde prioridade." },
  { id: "a3", date: "2026-07-14", author: "Ayuto", title: "Ajuste de custos de julho", body: "Shabu 50→60 e Nyx 40→50 pelo desempenho. Draken segue em observação." },
];

export const notifications: AppNotification[] = [
  { id: "n1", date: "2026-07-19T14:20:00", channel: "sistema", title: "Validador: elenco da CB incompleto", body: "A CB de sábado ainda não tem elenco definido. Faltam 6 dias.", read: false },
  { id: "n2", date: "2026-07-19T10:05:00", channel: "discord", title: "/disponibilidade — 3 pendentes", body: "Lumen, Draken e Hellsing ainda não responderam a convocação.", read: false },
  { id: "n3", date: "2026-07-18T22:40:00", channel: "push", title: "Resultado registrado", body: "CB vs Iron Wolves: vitória 5-2. MVP: Ayuto.", read: true },
  { id: "n4", date: "2026-07-17T09:00:00", channel: "email", title: "Resumo semanal do clã", body: "Win rate da semana: 71% · 0 DQs · 2 treinos realizados.", read: true },
  { id: "n5", date: "2026-07-15T18:30:00", channel: "sistema", title: "Custo atualizado", body: "Shabu subiu de 50 para 60 (reavaliação mensal).", read: true },
];

export const CURRENT_SEASON = seasons[0];
export const NEXT_CB = clanBattles[0];
export const OUR_CLAN = clans[0];

export const byId = new Map(players.map((p) => [p.id, p]));

export function playerName(id: string | undefined): string {
  if (!id) return "—";
  return byId.get(id)?.nickname ?? id;
}

export function clanById(id: string): Clan {
  return clans.find((c) => c.id === id) ?? clans[0];
}

export const MAPS_LIST = MAPS;
