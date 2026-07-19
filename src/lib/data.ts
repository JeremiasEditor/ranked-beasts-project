import type {
  Announcement,
  AppNotification,
  CalendarEvent,
  Clan,
  ClanBattle,
  Player,
  Season,
  Tournament,
  Weapon,
} from "./types";

// ————————————————————————————————————————————————————————————————
// DADOS DO CLÃ — preencha aqui conforme for cadastrando.
// Os jogadores abaixo estão com a ficha zerada; edite cost, elo,
// armas, wins/losses etc. de cada um.
// ————————————————————————————————————————————————————————————————

interface PlayerSeed {
  nickname: string;
  color: string;
  main?: Weapon;
  sec?: Weapon;
}

const ROSTER: PlayerSeed[] = [
  { nickname: "Ayuto", color: "#7c3aed" },
  { nickname: "Kitui", color: "#0891b2" },
  { nickname: "Kitsune", color: "#ec4899" },
  { nickname: "HGBR", color: "#b45309" },
  { nickname: "Obo", color: "#059669" },
  { nickname: "Hellsing", color: "#a855f7" },
  { nickname: "Shabu", color: "#0891b2" },
  { nickname: "Consagrado", color: "#b45309" },
];

export const players: Player[] = ROSTER.map((s) => ({
  id: s.nickname.toLowerCase(),
  nickname: s.nickname,
  discord: "",
  steam: "",
  brawlhallaId: "",
  avatarColor: s.color,
  elo1v1: 0,
  elo2v2: 0,
  mainWeapon: s.main ?? "Sword",
  secondaryWeapon: s.sec ?? "Sword",
  cost: 20,
  role: "titular",
  availability: "nao_respondeu",
  notes: "",
  leaderComments: [],
  dqs: 0,
  cbs: 0,
  tournaments: 0,
  wins: 0,
  losses: 0,
  stocksTaken: 0,
  stocksLost: 0,
  bestWinStreak: 0,
  worstLoseStreak: 0,
  currentStreak: 0,
  joinedAt: "2026-07-19",
  consistency: 0,
  attendanceRate: 0,
  costHistory: [],
  eloHistory: [],
  recentMatches: [],
  seasonStats: [],
  mvps: 0,
}));

// Apenas o nosso clã — cadastre os adversários aqui quando quiser.
export const clans: Clan[] = [
  {
    id: "rb",
    name: "Ranked Beasts",
    tag: "RB",
    color: "#7c3aed",
    logoEmoji: "🐺",
    leader: "",
    coLeader: "",
    playerIds: players.map((p) => p.id),
    points: 0,
    wins: 0,
    losses: 0,
    isOurs: true,
  },
];

// Uma temporada vazia para começar — edite nome, datas e regras.
export const seasons: Season[] = [
  {
    id: "s1",
    name: "Temporada 1",
    startDate: "2026-07-19",
    endDate: "2026-12-31",
    status: "ativa",
    rules: [
      "Saldo máximo definido semanalmente na agenda (Stock CB: definido diariamente)",
      "Máx. 1 jogador de custo ≥ 70 por elenco (exceção: 2 jogadores de exatamente 70)",
      "Reservas: mesma quantidade do elenco principal",
      "Reserva só entra com custo igual ou menor ao do jogador substituído",
      "Ordem de jogo obrigatória: do menor para o maior custo (exceto Stock CB e 1v1 de Custo)",
      "Desempate da tabela: menos DQs → vitórias em confronto direto",
    ],
    standings: [],
  },
];

export const clanBattles: ClanBattle[] = [];
export const tournaments: Tournament[] = [];
export const calendarEvents: CalendarEvent[] = [];
export const announcements: Announcement[] = [];
export const notifications: AppNotification[] = [];

export const CURRENT_SEASON = seasons[0];
export const NEXT_CB: ClanBattle | undefined = clanBattles.find((cb) => cb.result === "pending");
export const OUR_CLAN = clans[0];

export const byId = new Map(players.map((p) => [p.id, p]));

export function playerName(id: string | undefined): string {
  if (!id) return "—";
  return byId.get(id)?.nickname ?? id;
}

export function clanById(id: string): Clan {
  return clans.find((c) => c.id === id) ?? clans[0];
}

export const MAPS_LIST = ["Thundergard", "Mammoth Fortress", "Kings Pass", "Blackguard Keep", "Twilight Grove", "Brawlhaven"];
