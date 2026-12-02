import { panelMeta, type PanelKey } from "@/config/navigation";

import { Logo } from "./logo";
import { NavLinks } from "./nav-links";
import { PanelSwitcher } from "./panel-switcher";

export function SidebarContent({
  panel,
  canAccessAdmin,
  organizationName,
  onNavigate,
}: {
  panel: PanelKey;
  canAccessAdmin: boolean;
  organizationName?: string;
  onNavigate?: () => void;
}) {
  const meta = panelMeta[panel];

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center px-5">
        <Logo href={meta.home} />
      </div>
      <div className="space-y-3 px-3 pb-4">
        <PanelSwitcher current={panel} canAccessAdmin={canAccessAdmin} />
        <div className="rounded-lg border border-border bg-card/60 px-3 py-2.5">
          <p className="text-[10px] font-semibold tracking-[0.12em] text-muted-foreground/70 uppercase">{meta.description}</p>
          <p className="mt-0.5 truncate text-sm font-medium text-foreground">
            {panel === "admin" ? "AutoPilot AI — Plataforma" : (organizationName ?? "Sem organização")}
          </p>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-3 pb-6">
        <NavLinks panel={panel} onNavigate={onNavigate} />
      </div>
      <div className="border-t border-border px-5 py-4">
        <p className="text-[11px] text-muted-foreground">Automatize. Otimize. Evolua.</p>
      </div>
    </div>
  );
}
