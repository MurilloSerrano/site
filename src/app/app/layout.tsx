import type { Metadata } from "next";

import { AppShell } from "@/components/layout/app-shell";
import { requireSession } from "@/lib/auth/session";

// Sessão e permissões são avaliadas a cada requisição (nunca em build).
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: { default: "Painel", template: "%s · AutoPilot AI" } };

export default async function ClientLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSession();
  return (
    <AppShell panel="app" session={session}>
      {children}
    </AppShell>
  );
}
