# Ranked Beasts — Contrato da API (Ruby on Rails)

O frontend consome hoje uma camada de dados tipada em `src/lib/data.ts`. Para plugar o backend real,
implemente esta API Rails e troque os imports por chamadas HTTP (os tipos em `src/lib/types.ts` são o contrato).

## Stack

- Rails 7 (API mode) + PostgreSQL
- Redis + Sidekiq (jobs: convocação automática, resumo semanal, sync de elo)
- ActionCable (canal `availability` — disponibilidade em tempo real)
- Docker Compose: `api`, `db`, `redis`, `sidekiq`, `bot` (Discord)

## Modelos (schema)

| Modelo | Campos principais |
|---|---|
| `Player` | nickname, discord, steam, brawlhalla_id, elo_1v1, elo_2v2, main_weapon, secondary_weapon, cost, role (enum), availability (enum), notes, joined_at |
| `CostChange` | player_id, from_cost, to_cost, reason, created_at |
| `Clan` | name, tag, color, logo, leader, co_leader, points, ours (bool) |
| `Season` | name, start_date, end_date, status (enum), rules (jsonb) |
| `Standing` | season_id, clan_id, points, wins, losses |
| `ClanBattle` | season_id, opponent_clan_id, date, time, mode, saldo, map, result, score, replay_code, notes |
| `LineupSlot` | clan_battle_id, player_id, slot (titular/reserva), mvp (bool) |
| `Match` | clan_battle_id, player_id, opponent_player, result, stocks_taken, stocks_lost |
| `Tournament` | name, date, format, placement, prize, status |
| `CalendarEvent` | date, time, kind (enum), title, description |
| `Announcement` | author, title, body, pinned |
| `Notification` | channel (enum), title, body, read |
| `LeaderComment` | player_id, author, text (visível só para líder/co-líder) |

## Endpoints

```
GET/POST/PATCH/DELETE /api/v1/players            # + ?role=&availability=&q=&sort=
GET                    /api/v1/players/:id        # perfil completo (stats, timeline, matches)
PATCH                  /api/v1/players/:id/availability   # broadcast via ActionCable
POST                   /api/v1/players/:id/cost_changes
GET/POST               /api/v1/clans
GET/POST/PATCH         /api/v1/seasons            # POST /:id/finalize, POST /:id/duplicate
GET/POST/PATCH         /api/v1/clan_battles       # + resultado, replay, lineup
GET/POST               /api/v1/tournaments
GET                    /api/v1/history            # timeline consolidada
GET/POST               /api/v1/calendar_events
GET/POST               /api/v1/announcements
GET/PATCH              /api/v1/notifications
POST                   /api/v1/roster/generate    # body: RosterInput → RosterOption[] (porta o algoritmo de src/lib/roster.ts)
POST                   /api/v1/roster/validate    # body: lineup → RuleIssue[]
GET                    /api/v1/analytics/summary  # dashboards administrativos
```

## Jobs (Sidekiq)

- `ConvocationJob` — 72h antes da CB, dispara `/disponibilidade` no Discord e cria notificações.
- `WeeklyDigestJob` — resumo semanal por email (win rate, DQs, treinos).
- `CostReviewJob` — mensal: sugere mudanças de custo com base em WR/elo/consistência (líder aprova).
- `EloSyncJob` — sincroniza elo via API pública do Brawlhalla (`BRAWLHALLA_API_KEY`).

## Bot Discord

Serviço Node/Ruby separado consumindo a API: `/elenco`, `/presenca`, `/disponibilidade`,
`/custos`, `/cb`, `/tabela`, `/temporada`. Respostas de disponibilidade fazem `PATCH .../availability`,
que o ActionCable propaga ao dashboard do líder em tempo real.
