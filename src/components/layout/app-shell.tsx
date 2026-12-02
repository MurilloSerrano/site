import { FlaskConical } from "lucide-react";

import { TooltipProvider } from "@/components/ui/tooltip";
import type { PanelKey } from "@/config/navigation";
import { signOut } from "@/app/(auth)/actions";
import type { SessionContext } from "@/lib/auth/session";
import { canAccessAdminPanel, PLATFORM_ROLE_LABELS, ROLE_LABELS } from "@/lib/permissions/roles";

import { MobileNav } from "./mobile-nav";
import { SidebarContent } from "./sidebar-content";
import { UserMenu } from "./user-menu";

export function AppShell({
  panel,
  session,
  children,
}: {
  panel: PanelKey;
  session: SessionContext;
  children: React.ReactNode;
}) {
  const canAccessAdmin = canAccessAdminPanel(session.platformRole);
  const isDemo = session.mode === "demo";
  const roleLabel =
    panel === "admin"
      ? PLATFORM_ROLE_LABELS[session.platformRole]
      : session.organization
        ? ROLE_LABELS[session.organization.role]
        : "Sem organização";

  return (
    <TooltipProvider delayDuration={150}>
      <div className="min-h-dvh bg-background">
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-border bg-background-secondary lg:block">
          <SidebarContent panel={panel} canAccessAdmin={canAccessAdmin} organizationName={session.organization?.name} />
        </aside>

        <div className="lg:pl-64">
          <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-md sm:px-6 lg:px-8">
            <MobileNav panel={panel} canAccessAdmin={canAccessAdmin} organizationName={session.organization?.name} />
            <div className="flex min-w-0 flex-1 items-center gap-2">
              {isDemo ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-warning/25 bg-warning/10 px-2.5 py-1 text-[11px] font-medium text-warning">
                  <FlaskConical className="size-3" aria-hidden />
                  <span className="hidden sm:inline">Modo demonstração — sem login e sem dados reais</span>
                  <span className="sm:hidden">Demonstração</span>
                </span>
              ) : null}
            </div>
            <UserMenu
              name={session.user.name}
              email={session.user.email}
              roleLabel={roleLabel}
              canAccessAdmin={canAccessAdmin}
              isDemo={isDemo}
              signOutAction={signOut}
            />
          </header>

          <main className="mx-auto w-full max-w-[1400px] px-4 py-6 animate-in fade-in-0 duration-300 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </main>
        </div>
      </div>
    </TooltipProvider>
  );
}
