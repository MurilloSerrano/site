import type { OrganizationRole, PlatformRole } from "@/types/domain";

/**
 * Matriz de permissões por função dentro de uma organização.
 * Esta é a fonte da verdade no código; o banco replica as mesmas regras
 * nas policies de RLS (supabase/migrations). Mudou aqui, mude lá.
 */
export const PERMISSIONS = [
  "dashboard:view",
  "assistant:use",
  "diagnostics:create",
  "automations:view",
  "automations:manage",
  "automations:execute",
  "approvals:view",
  "approvals:decide",
  "integrations:view",
  "integrations:manage",
  "reports:view",
  "members:manage",
  "settings:manage",
  "billing:manage",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

const viewer: Permission[] = [
  "dashboard:view",
  "automations:view",
  "approvals:view",
  "integrations:view",
  "reports:view",
];

const member: Permission[] = [...viewer, "assistant:use", "diagnostics:create"];

const admin: Permission[] = [
  ...member,
  "automations:manage",
  "automations:execute",
  "approvals:decide",
  "integrations:manage",
  "members:manage",
  "settings:manage",
];

const owner: Permission[] = [...admin, "billing:manage"];

export const ROLE_PERMISSIONS: Record<OrganizationRole, ReadonlySet<Permission>> = {
  viewer: new Set(viewer),
  member: new Set(member),
  admin: new Set(admin),
  owner: new Set(owner),
};

export const ROLE_LABELS: Record<OrganizationRole, string> = {
  owner: "Proprietário",
  admin: "Administrador",
  member: "Membro",
  viewer: "Leitor",
};

export const PLATFORM_ROLE_LABELS: Record<PlatformRole, string> = {
  none: "—",
  platform_admin: "Admin da plataforma",
  platform_support: "Suporte",
};

export function can(role: OrganizationRole | null | undefined, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role].has(permission);
}

export function canAccessAdminPanel(platformRole: PlatformRole | null | undefined): boolean {
  return platformRole === "platform_admin" || platformRole === "platform_support";
}

/** Apenas administradores da plataforma alteram dados; suporte é somente leitura. */
export function canManagePlatform(platformRole: PlatformRole | null | undefined): boolean {
  return platformRole === "platform_admin";
}
