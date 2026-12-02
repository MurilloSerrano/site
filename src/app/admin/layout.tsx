import type { Metadata } from "next";

import { AppShell } from "@/components/layout/app-shell";
import { requirePlatformAdmin } from "@/lib/auth/session";

// Sessão e permissões são avaliadas a cada requisição (nunca em build).
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: { default: "Administração", template: "%s · Admin · AutoPilot AI" } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Verificação no servidor; o banco reforça com RLS (is_platform_staff()).
  const session = await requirePlatformAdmin();
  return (
    <AppShell panel="admin" session={session}>
      {children}
    </AppShell>
  );
}
