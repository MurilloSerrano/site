import type { Metadata } from "next";

import { ApprovalsBoard } from "@/components/automations/approvals-board";
import { DemoBadge } from "@/components/dashboard/demo-badge";
import { PageHeader } from "@/components/dashboard/page-header";
import { listApprovals } from "@/services/queries";

export const metadata: Metadata = { title: "Aprovações" };

export default async function ApprovalsPage() {
  const { source, data } = await listApprovals();
  return (
    <div className="space-y-6">
      <PageHeader
        title="Aprovações"
        description="Nenhuma ação externa sensível é executada sem a sua autorização. Revise o que será feito e os dados envolvidos."
        badge={source === "demo" ? <DemoBadge /> : null}
      />
      <ApprovalsBoard initial={data} isDemo={source === "demo"} />
    </div>
  );
}
