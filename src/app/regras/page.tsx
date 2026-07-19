import { AlertTriangle, Ban, Coins, Gavel, ListOrdered, ScrollText, Shield, Swords, Trophy, UserPlus, Users } from "lucide-react";
import { Badge, Card, PageHeader, SectionTitle } from "@/components/ui";
import { CB_MODES, COSTS } from "@/lib/types";

export default function RulesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Regras do Coliseu"
        subtitle="Ambiente competitivo próprio, com regras e balanceamento diferentes de ranked e torneios tradicionais"
      />

      <Card glow className="float-in">
        <p className="text-sm leading-relaxed text-muted">
          O <span className="font-semibold text-ink">Coliseu</span> tem como objetivo criar partidas equilibradas e disputadas,
          utilizando um sistema de <span className="font-semibold text-secondary">custo de jogadores</span>. O balanceamento é feito
          exclusivamente através dos custos — em condições normais (sem DQ), a grande maioria das partidas é disputada.
          Todos participam acreditando que todos estão de <span className="font-semibold text-ink">boa-fé</span> — esse é um pilar
          do Coliseu que deve ser cultivado por todos.
        </p>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pontuação */}
        <Card>
          <SectionTitle>
            <span className="flex items-center gap-2"><Trophy size={14} className="text-warning" /> Pontuação</span>
          </SectionTitle>
          <ul className="space-y-2 text-sm text-muted">
            <Rule>Vencer uma <b>Clan Battle</b> = 1 ponto para o clã.</Rule>
            <Rule>Também é possível pontuar vencendo <b>Clan Tournaments</b>.</Rule>
            <Rule>O clã com mais pontos na tabela da season se consagra <b>campeão do Coliseu de Clãs</b>.</Rule>
          </ul>
          <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-faint">Critérios de desempate</p>
          <ol className="mt-1.5 list-inside list-decimal space-y-1 text-sm text-muted">
            <li>Quantidade de DQs dos jogadores</li>
            <li>Vitórias em confronto direto em CBs</li>
          </ol>
        </Card>

        {/* Custos */}
        <Card>
          <SectionTitle>
            <span className="flex items-center gap-2"><Coins size={14} className="text-secondary" /> Custo de jogador</span>
          </SectionTitle>
          <div className="mb-3 flex flex-wrap gap-1.5">
            {COSTS.map((c) => (
              <Badge key={c} className="border-primary/30 bg-primary/10 font-bold tabular-nums text-secondary">{c}</Badge>
            ))}
          </div>
          <ul className="space-y-2 text-sm text-muted">
            <Rule>Custo inicial definido unicamente pelo <b>Streamer</b>.</Rule>
            <Rule>Ajustes discutidos pelos <b>ADMs</b> com auxílio da <b>Equipe Coliseum</b>, <b>Líderes</b> e <b>Co-líderes</b>.</Rule>
            <Rule><b>Critérios subjetivos:</b> decisões de jogo, spacing, execução mecânica, leitura de jogo, elo ranked 1v1 e 2v2.</Rule>
            <Rule><b>Critérios objetivos:</b> resultados no Coliseu, posições em torneios oficiais e consistência de elo.</Rule>
            <Rule>Custo oficialmente definido só muda em caso de <b>Jogador em Ascensão</b>.</Rule>
            <Rule>Discorda do custo? Leve ao canal de sugestões — o ajuste é feito se necessário.</Rule>
          </ul>
        </Card>
      </div>

      {/* Modos */}
      <Card>
        <SectionTitle>
          <span className="flex items-center gap-2"><Swords size={14} className="text-secondary" /> Modos de jogo</span>
        </SectionTitle>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {CB_MODES.map((m) => (
            <div key={m.mode} className="rounded-2xl border border-white/5 bg-surface/60 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold">{m.mode}</p>
                <Badge className="border-edge/50 bg-surface tabular-nums text-muted">{m.teamSize} titular{m.teamSize > 1 ? "es" : ""}</Badge>
              </div>
              <p className="mt-1 text-xs text-muted">{m.hint}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-faint">As CBs acontecem semanalmente e o modo é definido previamente na agenda da semana.</p>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Saldo e elencos */}
        <Card>
          <SectionTitle>
            <span className="flex items-center gap-2"><Users size={14} className="text-secondary" /> Saldo e elencos</span>
          </SectionTitle>
          <ul className="space-y-2 text-sm text-muted">
            <Rule>Cada elenco precisa respeitar um <b>saldo máximo</b>, definido semanalmente na agenda.</Rule>
            <Rule>No modo <b>Stock CB</b>, o saldo é definido <b>diariamente</b>.</Rule>
            <Rule>O número de jogadores exigido precisa ser informado (ex.: 3 jogadores numa 3v3).</Rule>
          </ul>
          <div className="mt-3 rounded-2xl border border-white/5 bg-surface/60 p-3 text-xs text-muted">
            <p className="mb-1.5 font-semibold uppercase tracking-wider text-faint">Exemplo — saldo 200 numa CB 4x4</p>
            <p>❌ 4 jogadores de custo 80 → 320 (inválido)</p>
            <p>✅ 1× 80 + 1× 50 + 2× 30 → 190</p>
            <p>✅ 4 jogadores de custo 50 → 200</p>
          </div>
        </Card>

        {/* Regras gerais dos elencos */}
        <Card>
          <SectionTitle>
            <span className="flex items-center gap-2"><ListOrdered size={14} className="text-secondary" /> Regras gerais dos elencos</span>
          </SectionTitle>
          <ul className="space-y-2 text-sm text-muted">
            <Rule>
              <b>Limite de jogadores caros:</b> no máximo 1 jogador de custo <b>70 ou maior</b> no elenco.
              Exceção: permitido <b>2 jogadores de custo exatamente 70</b>.
            </Rule>
            <Rule>
              <b>Ordem obrigatória de jogo:</b> do menor para o maior custo — salvo em <b>Stock CB</b> e <b>1v1 de Custo</b>.
            </Rule>
            <Rule><b>Regras semanais adicionais</b> podem aparecer na agenda para diversificar os elencos.</Rule>
            <Rule>
              <b>Diversidade de clã:</b> clãs precisam ser diversificados em custos. Um clã só de jogadores caros extrapola
              o saldo sempre e pode ser retirado da tabela.
            </Rule>
          </ul>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Reservas e DQ */}
        <Card>
          <SectionTitle>
            <span className="flex items-center gap-2"><Shield size={14} className="text-secondary" /> Reservas e DQ</span>
          </SectionTitle>
          <ul className="space-y-2 text-sm text-muted">
            <Rule>Nesta temporada, a quantidade de reservas é <b>a mesma do elenco principal</b>.</Rule>
            <Rule>Reserva substitui em caso de DQ, ou quando o Líder/Co-líder quiser trocar entre partidas.</Rule>
            <Rule>Reserva só entra com custo <b>igual ou menor</b> ao do jogador substituído.</Rule>
          </ul>
          <div className="mt-3 rounded-2xl border border-danger/20 bg-danger/5 p-3 text-sm text-muted">
            <p className="mb-1.5 flex items-center gap-1.5 font-semibold text-danger"><AlertTriangle size={14} /> O que é DQ?</p>
            <p className="text-xs leading-relaxed">
              Quando um jogador não aparece na hora do embate, é a desclassificação ("DQ"). Se um jogador faltar:
              o reserva entra (custo ≤ ao do faltante); sem reserva, o clã joga com um a menos; se <b>50% ou mais</b> do
              elenco der DQ sem substitutos, é DQ do elenco inteiro — consequentemente, <b>DQ do clã</b>.
              DQs em excesso acarretam punições.
            </p>
          </div>
        </Card>

        {/* Punições */}
        <Card>
          <SectionTitle>
            <span className="flex items-center gap-2"><Gavel size={14} className="text-danger" /> Banimentos e punições</span>
          </SectionTitle>
          <p className="mb-2 text-sm text-muted">Será punido ou banido todo jogador que:</p>
          <ul className="space-y-2 text-sm text-muted">
            <Rule icon={<Ban size={13} className="mt-0.5 shrink-0 text-danger" />}>Toma DQs frequentemente.</Rule>
            <Rule icon={<Ban size={13} className="mt-0.5 shrink-0 text-danger" />}>Quebra as Regras Básicas do Coliseu.</Rule>
            <Rule icon={<Ban size={13} className="mt-0.5 shrink-0 text-danger" />}>Falsifica custo no ato de inscrição.</Rule>
            <Rule icon={<Ban size={13} className="mt-0.5 shrink-0 text-danger" />}>Permite outra pessoa jogar por ele no Coliseu.</Rule>
          </ul>
          <p className="mt-3 rounded-2xl border border-warning/20 bg-warning/5 p-3 text-xs leading-relaxed text-muted">
            ⚠️ Líderes e clãs inteiros também podem ser punidos caso saibam de alguma situação e não denunciem ou corrijam
            o jogador. Líderes e Co-líderes agem como moderadores e respondem pelo bem-estar dos membros dentro e fora do
            Coliseu, podendo aplicar punições, inclusive banimentos.
          </p>
        </Card>
      </div>

      {/* Como entrar */}
      <Card>
        <SectionTitle>
          <span className="flex items-center gap-2"><UserPlus size={14} className="text-success" /> Como entrar num clã</span>
        </SectionTitle>
        <ol className="list-inside list-decimal space-y-1.5 text-sm text-muted">
          <li>Faça seu registro nas <b>inscrições de jogadores</b>.</li>
          <li>Seu custo é publicado no <b>mural de custos</b>.</li>
          <li>Líderes e Co-líderes chamam jogadores conforme as necessidades do clã — fique de olho na caixa de mensagens.</li>
        </ol>
        <p className="mt-3 flex items-center gap-1.5 text-xs text-faint">
          <ScrollText size={12} /> Comunicação fora do server do Coliseu é permitida, mas o Coliseu não se responsabiliza pelo que acontece fora dele.
        </p>
      </Card>
    </div>
  );
}

function Rule({ children, icon }: { children: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      {icon ?? <span className="mt-0.5 text-secondary">§</span>}
      <span className="leading-relaxed [&>b]:font-semibold [&>b]:text-ink">{children}</span>
    </li>
  );
}
