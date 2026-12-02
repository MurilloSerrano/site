"use client";

import { useState } from "react";
import { AlertTriangle, Check, CheckCircle2, Clock, Inbox, ShieldAlert, X } from "lucide-react";

import { DemoBadge } from "@/components/dashboard/demo-badge";
import { EmptyState } from "@/components/dashboard/empty-state";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn, formatDateTime } from "@/lib/utils";
import type { Approval } from "@/types/domain";

const RISK = {
  low: { label: "Risco baixo", variant: "success" },
  medium: { label: "Risco médio", variant: "warning" },
  high: { label: "Risco alto", variant: "destructive" },
} as const;

/**
 * Central de aprovações. Em modo demonstração as decisões mudam apenas o
 * estado local da tela e isso é dito explicitamente: nada é registrado nem executado.
 * Com o banco conectado, aprovar/rejeitar chamará uma Server Action que
 * valida permissão (approvals:decide), grava a decisão e o log de auditoria.
 */
export function ApprovalsBoard({ initial, isDemo }: { initial: Approval[]; isDemo: boolean }) {
  const [items, setItems] = useState(initial);
  const pending = items.filter((a) => a.status === "pending");
  const decided = items.filter((a) => a.status !== "pending");
  const [selectedId, setSelectedId] = useState<string | undefined>(pending[0]?.id);
  const [notice, setNotice] = useState<string | null>(null);
  const selected = items.find((a) => a.id === selectedId) ?? pending[0];

  function decide(id: string, status: "approved" | "rejected") {
    setItems((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status, decidedBy: "Você (demonstração)", decidedAt: new Date().toISOString() } : a)),
    );
    setNotice(
      status === "approved"
        ? "Aprovação registrada apenas nesta tela (demonstração). Nenhuma ação foi executada."
        : "Rejeição registrada apenas nesta tela (demonstração).",
    );
    const next = pending.find((a) => a.id !== id);
    setSelectedId(next?.id);
  }

  return (
    <div className="space-y-4">
      {notice ? (
        <div role="status" className="flex items-center justify-between gap-3 rounded-lg border border-primary/25 bg-primary/10 px-4 py-2.5 text-sm">
          <span className="flex items-center gap-2 text-primary-light">
            <CheckCircle2 className="size-4" aria-hidden /> {notice}
          </span>
          <Button size="sm" variant="ghost" onClick={() => setNotice(null)}>
            Fechar
          </Button>
        </div>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-5">
        <Card className="p-2 xl:col-span-2">
          <div className="flex items-center justify-between px-3 py-2">
            <p className="text-sm font-semibold">Pendentes ({pending.length})</p>
            {isDemo ? <DemoBadge label="demo" /> : null}
          </div>
          {pending.length === 0 ? (
            <div className="p-2">
              <EmptyState icon={Inbox} title="Nada aguardando você" description="Novas solicitações do agente aparecerão aqui." />
            </div>
          ) : (
            <ul className="space-y-1">
              {pending.map((a) => (
                <li key={a.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(a.id)}
                    className={cn(
                      "w-full rounded-lg border px-3 py-3 text-left transition-colors",
                      selected?.id === a.id ? "border-primary/40 bg-primary/[0.07]" : "border-transparent hover:bg-white/[0.03]",
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium">{a.title}</p>
                      <Badge variant={RISK[a.risk].variant}>{RISK[a.risk].label}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {a.automation} · {formatDateTime(a.requestedAt)}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="xl:col-span-3">
          {selected && selected.status === "pending" ? (
            <div className="flex h-full flex-col">
              <div className="space-y-2 border-b border-border p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold">{selected.title}</h2>
                  <Badge variant={RISK[selected.risk].variant}>{RISK[selected.risk].label}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{selected.description}</p>
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock className="size-3.5" aria-hidden /> Solicitado por {selected.requestedBy} em {formatDateTime(selected.requestedAt)}
                </p>
              </div>
              <div className="flex-1 space-y-3 p-5">
                <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">O que será executado</p>
                <dl className="divide-y divide-border rounded-lg border border-border">
                  {Object.entries(selected.payload).map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4 px-3 py-2 text-sm">
                      <dt className="text-muted-foreground">{k}</dt>
                      <dd className="text-right font-medium">{String(v)}</dd>
                    </div>
                  ))}
                </dl>
                {selected.risk === "high" ? (
                  <p className="flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
                    <ShieldAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                    Ação sensível: envolve dados pessoais ou comunicação externa. Revise antes de aprovar.
                  </p>
                ) : null}
              </div>
              <div className="flex flex-wrap items-center gap-2 border-t border-border p-4">
                <Button onClick={() => decide(selected.id, "approved")}>
                  <Check /> Aprovar
                </Button>
                <Button variant="secondary" onClick={() => decide(selected.id, "rejected")}>
                  <X /> Rejeitar
                </Button>
                {isDemo ? <span className="text-[11px] text-muted-foreground">Demonstração: nada será executado.</span> : null}
              </div>
            </div>
          ) : (
            <div className="p-6">
              <EmptyState icon={AlertTriangle} title="Selecione uma solicitação" description="Escolha um item pendente para ver os detalhes." />
            </div>
          )}
        </Card>
      </div>

      <Card>
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-sm font-semibold">Histórico de decisões</h2>
          <p className="text-xs text-muted-foreground">Toda decisão fica registrada no log de auditoria.</p>
        </div>
        {decided.length === 0 ? (
          <div className="p-5">
            <EmptyState icon={Inbox} title="Sem decisões ainda" description="Aprovações e rejeições aparecerão aqui." />
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {decided.map((a) => (
              <li key={a.id} className="flex flex-col gap-1 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{a.title}</p>
                  <p className="text-xs text-muted-foreground">{a.automation}</p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={a.status} />
                  <span className="text-xs text-muted-foreground">
                    {a.decidedBy} · {a.decidedAt ? formatDateTime(a.decidedAt) : "—"}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
