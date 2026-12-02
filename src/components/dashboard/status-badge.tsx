import { AlertTriangle, CheckCircle2, CircleDashed, Clock, Loader2, PauseCircle, XCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { ApprovalStatus, AutomationStatus, ExecutionStatus, IntegrationStatus, OrganizationStatus } from "@/types/domain";

type AnyStatus = AutomationStatus | ExecutionStatus | ApprovalStatus | IntegrationStatus | OrganizationStatus | "inactive";

const MAP: Record<AnyStatus, { label: string; variant: "success" | "warning" | "destructive" | "secondary" | "default"; icon: React.ElementType }> = {
  active: { label: "Ativa", variant: "success", icon: CheckCircle2 },
  paused: { label: "Pausada", variant: "secondary", icon: PauseCircle },
  draft: { label: "Rascunho", variant: "secondary", icon: CircleDashed },
  error: { label: "Com erro", variant: "destructive", icon: XCircle },
  success: { label: "Sucesso", variant: "success", icon: CheckCircle2 },
  failed: { label: "Falhou", variant: "destructive", icon: XCircle },
  running: { label: "Em execução", variant: "default", icon: Loader2 },
  awaiting_approval: { label: "Aguardando aprovação", variant: "warning", icon: Clock },
  pending: { label: "Pendente", variant: "warning", icon: Clock },
  approved: { label: "Aprovada", variant: "success", icon: CheckCircle2 },
  rejected: { label: "Rejeitada", variant: "destructive", icon: XCircle },
  expired: { label: "Expirada", variant: "secondary", icon: Clock },
  connected: { label: "Conectada", variant: "success", icon: CheckCircle2 },
  not_connected: { label: "Não conectada", variant: "secondary", icon: CircleDashed },
  planned: { label: "Planejada", variant: "default", icon: Clock },
  trial: { label: "Teste", variant: "default", icon: Clock },
  suspended: { label: "Suspensa", variant: "destructive", icon: AlertTriangle },
  inactive: { label: "Inativo", variant: "secondary", icon: PauseCircle },
};

export function StatusBadge({ status, label }: { status: AnyStatus; label?: string }) {
  const { label: defaultLabel, variant, icon: Icon } = MAP[status];
  return (
    <Badge variant={variant}>
      <Icon aria-hidden />
      {label ?? defaultLabel}
    </Badge>
  );
}
