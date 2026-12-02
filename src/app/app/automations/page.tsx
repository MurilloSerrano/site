import type { Metadata } from "next";
import Link from "next/link";
import { FlaskConical, Plus, ShieldCheck, Workflow } from "lucide-react";

import { DemoBadge } from "@/components/dashboard/demo-badge";
import { EmptyState } from "@/components/dashboard/empty-state";
import { PageHeader } from "@/components/dashboard/page-header";
import { PlannedAction } from "@/components/dashboard/planned-feature";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { TableCard } from "@/components/dashboard/table-card";
import { matchesQuery, TableToolbar } from "@/components/dashboard/table-toolbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDateTime, formatNumber, formatPercent } from "@/lib/utils";
import { listAutomations } from "@/services/queries";

export const metadata: Metadata = { title: "Automações" };

export default async function AutomationsPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const { q, status } = await searchParams;
  const { source, data } = await listAutomations();
  const rows = data.filter((a) => matchesQuery(q, a.name, a.description, a.tools.join(" ")) && (!status || a.status === status));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Automações"
        description="Central das automações da empresa: status, ferramentas, execuções e taxa de sucesso."
        badge={source === "demo" ? <DemoBadge /> : null}
        actions={
          <>
            <Button variant="secondary" asChild>
              <Link href="/app/assistant">Criar com o assistente</Link>
            </Button>
            <PlannedAction variant="default" reason="A criação manual será habilitada com o banco e o n8n conectados.">
              <Plus /> Nova automação
            </PlannedAction>
          </>
        }
      />

      <TableCard
        toolbar={
          <TableToolbar
            q={q}
            status={status}
            placeholder="Buscar por nome, descrição ou ferramenta"
            statusOptions={[
              { value: "active", label: "Ativas" },
              { value: "paused", label: "Pausadas" },
              { value: "error", label: "Com erro" },
              { value: "draft", label: "Rascunhos" },
            ]}
          />
        }
        footer={
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="size-3.5" aria-hidden /> Automações que enviam mensagens externas ou alteram dados exigem aprovação.
          </span>
        }
      >
        {rows.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Workflow}
              title={data.length === 0 ? "Nenhuma automação ainda" : "Nenhuma automação encontrada"}
              description={
                data.length === 0
                  ? "Faça um diagnóstico ou peça ao assistente uma sugestão para criar a primeira."
                  : "Ajuste a busca ou o filtro de status."
              }
            />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Automação</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Ferramentas</TableHead>
                <TableHead>Última execução</TableHead>
                <TableHead className="text-right">Execuções</TableHead>
                <TableHead className="text-right">Sucesso</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="max-w-sm whitespace-normal">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium">{a.name}</p>
                      {a.requiresApproval ? <Badge variant="outline">Requer aprovação</Badge> : null}
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">{a.description}</p>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={a.status} />
                  </TableCell>
                  <TableCell>
                    <div className="flex max-w-56 flex-wrap gap-1">
                      {a.tools.map((t) => (
                        <Badge key={t} variant="secondary">
                          {t}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{a.lastRunAt ? formatDateTime(a.lastRunAt) : "Nunca executada"}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatNumber(a.runs)}</TableCell>
                  <TableCell className="text-right tabular-nums">{a.successRate === null ? "—" : formatPercent(a.successRate)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <PlannedAction size="sm" variant="ghost" reason="Testes serão executados no n8n após a conexão e com autorização.">
                        <FlaskConical /> Testar
                      </PlannedAction>
                      <PlannedAction size="sm" variant="ghost" reason="Edição, ativação e histórico detalhado após a conexão com o banco.">
                        Configurar
                      </PlannedAction>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </TableCard>
    </div>
  );
}
