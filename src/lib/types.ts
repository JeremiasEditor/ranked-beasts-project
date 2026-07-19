// Domínio Ranked Beasts — espelha o schema planejado da API Rails (ver docs/API.md)

export type Weapon =
  | "Sword"
  | "Hammer"
  | "Spear"
  | "Katars"
  | "Rocket Lance"
  | "Axe"
  | "Blasters"
  | "Bow"
  | "Gauntlets"
  | "Scythe"
  | "Cannon"
  | "Orb"
  | "Greatsword"
  | "Battle Boots"
  | "Chakram";

export type PlayerRole = "titular" | "reserva" | "banido";

export type Availability =
  | "confirmado"
  | "disponivel"
  | "talvez"
  | "ausente"
  | "nao_respondeu";

// 10 faixas de custo do Coliseu
export type Cost = 20 | 30 | 40 | 50 | 60 | 70 | 80 | 90 | 100 | 110;

export const COSTS: Cost[] = [20, 30, 40, 50, 60, 70, 80, 90, 100, 110];

export interface CostChange {
  date: string; // ISO
  from: Cost;
  to: Cost;
  reason: string;
}

export interface MatchSummary {
  id: string;
  date: string;
  opponent: string; // clã adversário
  opponentPlayer: string;
  mode: string;
  result: "win" | "loss";
  score: string; // ex.: "3-1"
  stocksTaken: number;
  stocksLost: number;
  mvp: boolean;
}

export interface SeasonStat {
  seasonId: string;
  wins: number;
  losses: number;
  dqs: number;
  mvps: number;
  avgCost: number;
}

export interface Player {
  id: string;
  nickname: string;
  discord: string;
  steam: string;
  brawlhallaId: string;
  avatarColor: string; // cor do avatar por iniciais
  elo1v1: number;
  elo2v2: number;
  mainWeapon: Weapon;
  secondaryWeapon: Weapon;
  cost: Cost;
  role: PlayerRole;
  availability: Availability;
  notes: string; // observações
  leaderComments: { date: string; author: string; text: string }[];
  dqs: number;
  cbs: number;
  tournaments: number;
  wins: number;
  losses: number;
  stocksTaken: number;
  stocksLost: number;
  bestWinStreak: number;
  worstLoseStreak: number;
  currentStreak: number; // positivo = vitórias seguidas, negativo = derrotas
  joinedAt: string;
  consistency: number; // 0..1 — desvio de performance entre CBs
  attendanceRate: number; // 0..1 — presença em CBs convocadas
  costHistory: CostChange[];
  eloHistory: { week: string; elo2v2: number; winRate: number }[];
  recentMatches: MatchSummary[];
  seasonStats: SeasonStat[];
  mvps: number;
}

export interface Clan {
  id: string;
  name: string;
  tag: string;
  color: string;
  logoEmoji: string;
  leader: string;
  coLeader: string;
  playerIds: string[];
  points: number;
  wins: number;
  losses: number;
  isOurs?: boolean;
}

export type SeasonStatus = "ativa" | "finalizada" | "planejada";

export interface Season {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  status: SeasonStatus;
  rules: string[];
  standings: { clanId: string; points: number; wins: number; losses: number }[];
}

// Modos oficiais do Coliseu
export type CbMode =
  | "CB 4x4"
  | "CB 3x3"
  | "CB 2x2"
  | "2v2 Clássico"
  | "2v2 Revezamento"
  | "2v2 Equipe"
  | "Stock CB"
  | "1v1 de Custo"
  | "Kung Foot";

export const CB_MODES: { mode: CbMode; teamSize: number; hint: string }[] = [
  { mode: "CB 4x4", teamSize: 4, hint: "1v1 entre equipes — troca após perder as 3 stocks" },
  { mode: "CB 3x3", teamSize: 3, hint: "1v1 entre equipes — troca após perder as 3 stocks" },
  { mode: "CB 2x2", teamSize: 2, hint: "1v1 entre equipes — troca após perder as 3 stocks" },
  { mode: "2v2 Clássico", teamSize: 2, hint: "Formato igual ao ranked 2v2" },
  { mode: "2v2 Revezamento", teamSize: 3, hint: "Sempre trocando um jogador" },
  { mode: "2v2 Equipe", teamSize: 4, hint: "Duas duplas jogando pelo mesmo clã" },
  { mode: "Stock CB", teamSize: 4, hint: "Rotação por stock — saldo definido diariamente" },
  { mode: "1v1 de Custo", teamSize: 1, hint: "1v1 entre jogadores do mesmo custo" },
  { mode: "Kung Foot", teamSize: 2, hint: "5 minutos fixos · 25% de dano" },
];

// Modos em que a ordem obrigatória (menor → maior custo) NÃO se aplica
export const MODES_SEM_ORDEM: CbMode[] = ["Stock CB", "1v1 de Custo"];

export interface ClanBattle {
  id: string;
  seasonId: string;
  date: string;
  time: string;
  mode: CbMode;
  saldo: number; // teto de custo da semana
  map: string;
  opponentClanId: string;
  result: "win" | "loss" | "pending";
  score?: string;
  replayCode?: string;
  notes?: string;
  lineup: string[]; // player ids titulares
  reserves: string[];
  mvpPlayerId?: string;
}

export type EventKind = "cb" | "ct" | "treino" | "reuniao" | "evento";

export interface CalendarEvent {
  id: string;
  date: string;
  time: string;
  kind: EventKind;
  title: string;
  description?: string;
}

export interface Tournament {
  id: string;
  name: string;
  date: string;
  format: string;
  placement: string;
  prize?: string;
  roster: string[];
  status: "inscrito" | "em_andamento" | "finalizado";
}

export interface Announcement {
  id: string;
  date: string;
  author: string;
  title: string;
  body: string;
  pinned?: boolean;
}

export interface AppNotification {
  id: string;
  date: string;
  channel: "discord" | "email" | "sistema" | "push";
  title: string;
  body: string;
  read: boolean;
}

// ——— Gerador de elenco ———

export interface RosterInput {
  mode: CbMode;
  saldoCap: number;
  teamSize: number;
  reserveSize: number;
  specialRules: {
    // Regra geral do Coliseu: máx. 1 jogador de custo ≥ 70
    // (exceção: 2 jogadores de custo exatamente 70)
    limiteCaros: boolean;
    maxDqsPerPlayer: number | null;
    allowMaybe: boolean; // permitir disponibilidade "talvez"
    requiredPlayerIds: string[];
    excludedPlayerIds: string[];
  };
}

export interface ScoredPlayer {
  player: Player;
  score: number;
  reasons: string[];
}

export interface RosterOption {
  label: string;
  players: Player[];
  reserves: Player[];
  saldo: number;
  efficiency: number; // 0..100
  avgWinRate: number;
  avgKd: number;
  synergyBonus: number;
  explanation: ScoredPlayer[];
}

export type RuleIssueLevel = "error" | "warning" | "ok";

export interface RuleIssue {
  level: RuleIssueLevel;
  message: string;
}
