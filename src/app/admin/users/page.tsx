import type { Metadata } from "next";
import { UserPlus, Users } from "lucide-react";

import { DemoBadge } from "@/components/dashboard/demo-badge";
import { EmptyState } from "@/components/dashboard/empty-state";
import { PageHeader } from "@/components/dashboard/page-header";
import { PlannedAction } from "@/components/dashboard/planned-feature";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { TableCard } from "@/components/dashboard/table-card";
import { matchesQuery, TableToolbar } from "@/components/dashboard/table-toolbar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PLATFORM_ROLE_LABELS, ROLE_LABELS } from "@/lib/permissions/roles";
import { formatDateTime, initials } from "@/lib/utils";
import { listPlatformUsers } from "@/services/queries";

export const metadata: Metadata = { title: "Usuários" };

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const { q, status } = await searchParams;
  const { source, data } = await listPlatformUsers();
  const rows = data.filter(
    (u) =>
      matchesQuery(q, u.name, u.email, u.organization) &&
      (!status || (status === "active" ? u.active : !u.active)),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Usuários"
        description="Todos os usuários da plataforma, suas empresas, funções e permissões de acesso."
        badge={source === "demo" ? <DemoBadge /> : null}
        actions={
          <PlannedAction variant="default" reason="Convites serão enviados pelo Supabase Auth após a configuração.">
            <UserPlus /> Convidar usuário
          </PlannedAction>
        }
      />
      <TableCard
        toolbar={
          <TableToolbar
            q={q}
            status={status}
            placeholder="Buscar por nome, e-mail ou empresa"
            statusOptions={[
              { value: "active", label: "Ativos" },
              { value: "inactive", label: "Inativos" },
            ]}
          />
        }
        footer={`${rows.length} de ${data.length} usuários`}
      >
        {rows.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={Users} title="Nenhum usuário encontrado" description="Ajuste a busca ou o filtro." />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Usuário</TableHead>
                <TableHead>Empresa</TableHead>
                <TableHead>Função</TableHead>
                <TableHead>Acesso à plataforma</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Último acesso</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarFallback>{initials(u.name)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{u.name}</p>
                        <p className="text-xs text-muted-foreground">{u.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{u.organization}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{ROLE_LABELS[u.role]}</Badge>
                  </TableCell>
                  <TableCell>
                    {u.platformRole === "none" ? (
                      <span className="text-muted-foreground">—</span>
                    ) : (
                      <Badge>{PLATFORM_ROLE_LABELS[u.platformRole]}</Badge>
                    )}
                  </TableCell>
                  <TableCell>{u.active ? <StatusBadge status="active" label="Ativo" /> : <StatusBadge status="inactive" />}</TableCell>
                  <TableCell className="text-muted-foreground">{formatDateTime(u.lastSeenAt)}</TableCell>
                  <TableCell className="text-right">
                    <PlannedAction size="sm" variant="ghost" reason="Alteração de permissões e bloqueio de acesso serão habilitados com o banco conectado.">
                      Permissões
                    </PlannedAction>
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
