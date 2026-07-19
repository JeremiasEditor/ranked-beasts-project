"use client";

import { useState } from "react";
import { Bot, Coins, Shield, Terminal } from "lucide-react";
import { Badge, Card, PageHeader, SectionTitle, cn } from "@/components/ui";
import { COSTS } from "@/lib/types";

const BOT_COMMANDS: [string, string][] = [
  ["/elenco", "Mostra o elenco titular e reservas da próxima CB"],
  ["/presenca", "Registra presença do jogador para a semana"],
  ["/disponibilidade", "Abre a votação de disponibilidade (Disponível / Talvez / Ausente)"],
  ["/custos", "Lista os custos atuais de todos os jogadores"],
  ["/cb", "Detalhes da próxima Clan Battle — data, modo, saldo e mapa"],
  ["/tabela", "Tabela atualizada do campeonato"],
  ["/temporada", "Resumo da temporada ativa e regras da semana"],
];

export default function SettingsPage() {
  const [toggles, setToggles] = useState({
    notifDiscord: true,
    notifEmail: true,
    notifPush: false,
    autoValidator: true,
    autoConvocacao: true,
    publicStats: false,
  });

  const flip = (k: keyof typeof toggles) => setToggles((t) => ({ ...t, [k]: !t[k] }));

  return (
    <div className="space-y-6">
      <PageHeader title="Configurações" subtitle="Preferências do clã, notificações, custos e integração com o bot do Discord" />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <SectionTitle>
            <span className="flex items-center gap-2"><Shield size={14} className="text-secondary" /> Clã</span>
          </SectionTitle>
          <div className="space-y-3 text-sm">
            <Field label="Nome do clã" value="Ranked Beasts" />
            <Field label="Tag" value="RB" />
            <Field label="Líder" value="" />
            <Field label="Co-líder" value="" />
            <div>
              <p className="mb-1.5 text-xs font-medium uppercase tracking-wider text-muted">Cor do clã</p>
              <div className="flex gap-2">
                {["#7c3aed", "#a855f7", "#0891b2", "#ec4899", "#059669", "#b45309"].map((c, i) => (
                  <button
                    key={c}
                    className={cn("h-8 w-8 rounded-xl transition-transform hover:scale-110", i === 0 && "ring-2 ring-white/60 ring-offset-2 ring-offset-surface")}
                    style={{ background: c }}
                    aria-label={`Cor ${c}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <SectionTitle>Notificações e automações</SectionTitle>
          <div className="space-y-2">
            <SettingToggle label="Avisos no Discord (webhook)" checked={toggles.notifDiscord} onChange={() => flip("notifDiscord")} />
            <SettingToggle label="Resumo semanal por email" checked={toggles.notifEmail} onChange={() => flip("notifEmail")} />
            <SettingToggle label="Notificações push no celular" checked={toggles.notifPush} onChange={() => flip("notifPush")} />
            <SettingToggle label="Validador automático ao montar elenco" checked={toggles.autoValidator} onChange={() => flip("autoValidator")} />
            <SettingToggle label="Convocação automática 72h antes da CB" checked={toggles.autoConvocacao} onChange={() => flip("autoConvocacao")} />
            <SettingToggle label="Estatísticas públicas (perfil do clã)" checked={toggles.publicStats} onChange={() => flip("publicStats")} />
          </div>
        </Card>
      </div>

      <Card>
        <SectionTitle>
          <span className="flex items-center gap-2"><Coins size={14} className="text-warning" /> Sistema de custos</span>
        </SectionTitle>
        <p className="mb-3 text-sm text-muted">As 10 faixas de custo do Coliseu, usadas pelo validador e pelo gerador de elenco:</p>
        <div className="flex flex-wrap gap-2">
          {COSTS.map((c) => (
            <Badge key={c} className="border-primary/30 bg-primary/10 px-3 py-1 text-sm font-bold tabular-nums text-secondary">{c}</Badge>
          ))}
        </div>
        <p className="mt-3 text-xs text-faint">
          Custo inicial definido pelo Streamer; ajustes discutidos pelos ADMs com a Equipe Coliseum, Líderes e Co-líderes.
          Após definido oficialmente, o custo só muda em caso de Jogador em Ascensão.
        </p>
      </Card>

      <Card>
        <SectionTitle>
          <span className="flex items-center gap-2"><Bot size={14} className="text-secondary" /> Bot do Discord</span>
        </SectionTitle>
        <div className="mb-4 flex items-center gap-2">
          <Badge className="border-warning/30 bg-warning/10 text-warning">○ Não conectado</Badge>
          <span className="text-xs text-faint">Conecte o bot ao servidor do clã para habilitar os comandos</span>
        </div>
        <div className="grid gap-2 md:grid-cols-2">
          {BOT_COMMANDS.map(([cmd, desc]) => (
            <div key={cmd} className="flex items-start gap-3 rounded-2xl border border-white/5 bg-surface/60 p-3">
              <Terminal size={14} className="mt-0.5 shrink-0 text-secondary" />
              <div>
                <code className="text-sm font-bold text-secondary">{cmd}</code>
                <p className="mt-0.5 text-xs text-muted">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="mb-1.5 text-xs font-medium uppercase tracking-wider text-muted">{label}</p>
      <input
        defaultValue={value}
        className="w-full rounded-2xl border border-white/10 bg-surface px-3 py-2.5 text-sm font-medium focus:border-primary/60 focus:outline-none"
      />
    </div>
  );
}

function SettingToggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <button
      onClick={onChange}
      className="flex w-full items-center justify-between rounded-2xl border border-white/5 bg-surface/60 px-4 py-3 text-left text-sm transition-colors hover:bg-white/[0.04]"
    >
      <span className={checked ? "font-medium" : "text-muted"}>{label}</span>
      <span className={cn("flex h-5 w-9 items-center rounded-full p-0.5 transition-colors", checked ? "bg-primary" : "bg-edge")}>
        <span className={cn("h-4 w-4 rounded-full bg-white transition-transform", checked && "translate-x-4")} />
      </span>
    </button>
  );
}
