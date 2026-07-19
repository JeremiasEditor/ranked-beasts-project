# 🐺 Ranked Beasts — Coliseu Manager

Plataforma premium de gerenciamento de clãs do Coliseu de Brawlhalla.
Dark, glassmorphism, gradientes roxos — no espírito de FACEIT / OP.GG / League Client.

## Rodando

```bash
npm install
npm run dev   # http://localhost:3000
```

## Módulos

- **Dashboard** — próxima CB, dias restantes, saldo/modo da semana, disponíveis, últimos resultados, tabela, anúncios, cards rápidos e gráfico de evolução.
- **Jogadores** — tabela completa (elo, armas, custo, WR, KD, DQs, status, disponibilidade) com busca, filtros e ordenação; perfil individual com timeline, gráficos, últimas partidas, temporadas, histórico de custos e comentários internos do líder.
- **IA de Escalação** (`/ia`) — gerador combinatório de elenco (modo, saldo, regras especiais, disponibilidade) com % de eficiência, explicação por jogador, reservas ideais, builder drag & drop e **validador de regras em tempo real**.
- **Clãs, Temporadas, Clan Battles, Torneios, Histórico** — cadastro e consulta completos.
- **Estatísticas** — visão geral (pizza/linha/barras), **Comparação** de jogadores (radar + frente a frente) e **Hall da Fama**.
- **Analytics** — quem mais joga, quem mais falta, quem mais vence, evolução e queda de rendimento.
- **Calendário** — mensal e semanal (CB, CT, treino, reunião, evento).
- **Notificações** — Discord, email, sistema e push.
- **Configurações** — clã, automações, sistema de custos e bot do Discord.

## Arquitetura

```
src/lib/types.ts    # domínio tipado (contrato com a API Rails — ver docs/API.md)
src/lib/data.ts     # seed determinístico (troque por fetch quando a API existir)
src/lib/roster.ts   # motor de escalação: scoring, sinergia, gerador e validador
src/lib/stats.ts    # cálculos derivados (WR, KD, formatação)
src/components/     # átomos/moléculas reutilizáveis + charts + shell
src/app/            # rotas (App Router)
```

Backend planejado (Rails API + PostgreSQL + Redis + Sidekiq + ActionCable + Docker): **docs/API.md**.
