import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";

import { isDemoMode } from "@/lib/env";
import { canAccessAdminPanel } from "@/lib/permissions/roles";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { OrganizationRole, PlatformRole } from "@/types/domain";

export interface SessionContext {
  mode: "demo" | "authenticated";
  user: { id: string; name: string; email: string };
  platformRole: PlatformRole;
  organization: { id: string; name: string; role: OrganizationRole } | null;
}

const DEMO_SESSION: SessionContext = {
  mode: "demo",
  user: { id: "demo-user", name: "Usuário demonstração", email: "demo@autopilot.local" },
  platformRole: "platform_admin",
  organization: { id: "demo-org", name: "Clínica Exemplo (demo)", role: "owner" },
};

/**
 * Resolve o usuário atual no servidor. Em modo demonstração devolve uma
 * sessão fictícia claramente identificada; caso contrário consulta o
 * Supabase (perfil + primeira organização), sempre sob RLS.
 */
export const getSession = cache(async (): Promise<SessionContext | null> => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return isDemoMode() ? DEMO_SESSION : null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return isDemoMode() ? DEMO_SESSION : null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, platform_role")
    .eq("id", user.id)
    .maybeSingle();

  const { data: membership } = await supabase
    .from("organization_members")
    .select("role, organizations(id, name)")
    .eq("user_id", user.id)
    .eq("status", "active")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  const org = membership?.organizations as unknown as { id: string; name: string } | null;

  return {
    mode: "authenticated",
    user: { id: user.id, name: profile?.full_name ?? user.email ?? "Usuário", email: user.email ?? "" },
    platformRole: (profile?.platform_role as PlatformRole) ?? "none",
    organization: org ? { id: org.id, name: org.name, role: membership!.role as OrganizationRole } : null,
  };
});

export async function requireSession() {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}

/** Protege o painel administrativo no servidor. O banco reforça via RLS. */
export async function requirePlatformAdmin() {
  const session = await requireSession();
  if (!canAccessAdminPanel(session.platformRole)) redirect("/app");
  return session;
}
