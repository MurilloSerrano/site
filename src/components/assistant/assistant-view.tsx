"use client";

import { useState } from "react";
import { Bot, Check, CheckCircle2, Info, MessageSquarePlus, Send, Sparkles, X } from "lucide-react";

import { DemoBadge } from "@/components/dashboard/demo-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { cn, formatDateTime } from "@/lib/utils";

interface Conversation {
  id: string;
  title: string;
  updatedAt: string;
}

type Decision = "pending" | "approved" | "rejected";

const SUGGESTIONS = [
  "Quero reduzir faltas em consultas",
  "Quais tarefas da minha equipe posso automatizar?",
  "Crie um fluxo para responder leads do site",
  "Gere um relatório das automações deste mês",
];

/**
 * Interface do assistente. Nesta entrega a conversa exibida é demonstrativa
 * e o envio está desabilitado: a integração real com a Claude API (via
 * Route Handler no servidor) entra na etapa de integrações.
 */
export function AssistantView({ conversations, aiAvailable }: { conversations: Conversation[]; aiAvailable: boolean }) {
  const [activeId, setActiveId] = useState(conversations[0]?.id);
  const [decision, setDecision] = useState<Decision>("pending");

  return (
    <div className="grid min-h-[calc(100dvh-13rem)] gap-4 lg:grid-cols-[260px_1fr]">
      {/* Histórico */}
      <Card className="hidden flex-col p-3 lg:flex">
        <Button variant="secondary" className="w-full justify-start" disabled title="Disponível com a Claude API conectada">
          <MessageSquarePlus /> Nova conversa
        </Button>
        <div className="mt-4 flex items-center justify-between px-2">
          <p className="text-[10px] font-semibold tracking-[0.12em] text-muted-foreground/70 uppercase">Histórico</p>
          <DemoBadge label="demo" />
        </div>
        <ul className="mt-2 space-y-1">
          {conversations.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => setActiveId(c.id)}
                className={cn(
                  "w-full rounded-lg px-3 py-2 text-left transition-colors",
                  c.id === activeId ? "bg-primary/10 text-foreground" : "text-muted-foreground hover:bg-white/[0.03] hover:text-foreground",
                )}
              >
                <span className="block truncate text-sm font-medium">{c.title}</span>
                <span className="block text-[11px] text-muted-foreground">{formatDateTime(c.updatedAt)}</span>
              </button>
            </li>
          ))}
        </ul>
      </Card>

      {/* Conversa */}
      <Card className="flex min-h-[560px] flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary-light">
              <Sparkles className="size-4" aria-hidden />
            </span>
            <div>
              <p className="text-sm font-semibold">AutoPilot AI</p>
              <p className="text-[11px] text-muted-foreground">Modo assistido · executa somente após aprovação</p>
            </div>
          </div>
          <DemoBadge label="Conversa demonstrativa" />
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-6" aria-live="polite">
          <Message role="user">
            Temos muitas faltas nas consultas. Hoje a recepção liga para cada paciente na véspera, mas não dá conta. O que
            podemos automatizar?
          </Message>

          <Message role="assistant">
            <p>
              Entendi. Pelo que você descreveu, o gargalo está na confirmação manual por telefone. Antes de propor algo,
              considerei: agenda no Google Calendar, cerca de 40 consultas por dia e pacientes que preferem WhatsApp.
            </p>
            <div className="mt-4 rounded-xl border border-border-strong bg-background-secondary">
              <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 text-primary-light" aria-hidden />
                  <p className="text-sm font-semibold">Plano de ação proposto</p>
                </div>
                <Badge variant="secondary">Complexidade baixa</Badge>
              </div>
              <ol className="space-y-3 px-4 py-4 text-sm">
                {[
                  ["Gatilho diário às 17h", "Ler as consultas do dia seguinte no Google Calendar."],
                  ["Mensagem de confirmação", "Enviar lembrete pelo WhatsApp com opções Confirmar / Remarcar."],
                  ["Registro das respostas", "Atualizar o evento na agenda e avisar a recepção sobre remarcações."],
                  ["Monitoramento", "Relatório semanal com taxa de confirmação e faltas."],
                ].map(([title, text], i) => (
                  <li key={title} className="flex gap-3">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[11px] font-semibold text-primary-light">
                      {i + 1}
                    </span>
                    <span>
                      <span className="font-medium">{title}.</span> <span className="text-muted-foreground">{text}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <div className="grid gap-3 border-t border-border px-4 py-3 text-xs sm:grid-cols-3">
                <div>
                  <p className="text-muted-foreground">Ferramentas</p>
                  <p className="mt-0.5 font-medium">Google Calendar, WhatsApp, n8n</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Benefício esperado</p>
                  <p className="mt-0.5 font-medium">Menos faltas e ligações manuais</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Riscos</p>
                  <p className="mt-0.5 font-medium">Dados pessoais de pacientes (LGPD)</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 border-t border-border px-4 py-3">
                {decision === "pending" ? (
                  <>
                    <Button size="sm" onClick={() => setDecision("approved")}>
                      <Check /> Aprovar plano
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => setDecision("rejected")}>
                      <X /> Rejeitar
                    </Button>
                    <span className="text-[11px] text-muted-foreground">Aprovar apenas prepara a automação; nada é enviado.</span>
                  </>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 text-xs" role="status">
                    <Badge variant={decision === "approved" ? "success" : "destructive"}>
                      {decision === "approved" ? "Plano aprovado" : "Plano rejeitado"}
                    </Badge>
                    <span className="text-muted-foreground">
                      Demonstração: a decisão não foi registrada e nenhuma ação foi executada.
                    </span>
                    <Button size="sm" variant="ghost" onClick={() => setDecision("pending")}>
                      Desfazer
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </Message>
        </div>

        <div className="border-t border-border p-4">
          {!aiAvailable ? (
            <p className="mb-3 flex items-start gap-2 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
              <Info className="mt-0.5 size-3.5 shrink-0 text-primary-light" aria-hidden />
              O envio de mensagens será habilitado quando a Claude API e o login estiverem configurados. Nenhuma resposta é
              simulada.
            </p>
          ) : null}
          <div className="mb-3 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <span key={s} className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
                {s}
              </span>
            ))}
          </div>
          <form className="flex items-end gap-2" onSubmit={(e) => e.preventDefault()}>
            <Textarea
              placeholder="Descreva um problema, peça um diagnóstico ou uma automação…"
              className="max-h-40 min-h-11 resize-none"
              rows={1}
              disabled={!aiAvailable}
              aria-label="Mensagem para o AutoPilot AI"
            />
            <Button type="submit" size="icon" disabled={!aiAvailable} aria-label="Enviar mensagem">
              <Send />
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}

function Message({ role, children }: { role: "user" | "assistant"; children: React.ReactNode }) {
  const isUser = role === "user";
  return (
    <div className={cn("flex gap-3", isUser && "flex-row-reverse")}>
      <span
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
          isUser ? "bg-muted text-foreground" : "bg-primary/15 text-primary-light",
        )}
        aria-hidden
      >
        {isUser ? "VC" : <Bot className="size-4" />}
      </span>
      <div
        className={cn(
          "max-w-[min(42rem,85%)] rounded-2xl px-4 py-3 text-sm leading-relaxed",
          isUser ? "rounded-tr-sm bg-primary text-primary-foreground" : "rounded-tl-sm border border-border bg-background-secondary/60",
        )}
      >
        {children}
      </div>
    </div>
  );
}
