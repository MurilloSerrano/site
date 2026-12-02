import { describe, expect, it } from "vitest";

import { can, canAccessAdminPanel, canManagePlatform, PERMISSIONS, ROLE_PERMISSIONS } from "@/lib/permissions/roles";

describe("permissões por função", () => {
  it("owner tem todas as permissões", () => {
    for (const p of PERMISSIONS) expect(can("owner", p)).toBe(true);
  });

  it("somente owner gerencia cobrança", () => {
    expect(can("admin", "billing:manage")).toBe(false);
    expect(can("member", "billing:manage")).toBe(false);
  });

  it("member usa o assistente mas não decide aprovações nem gerencia automações", () => {
    expect(can("member", "assistant:use")).toBe(true);
    expect(can("member", "approvals:decide")).toBe(false);
    expect(can("member", "automations:manage")).toBe(false);
  });

  it("viewer é somente leitura", () => {
    for (const p of ROLE_PERMISSIONS.viewer) expect(p.endsWith(":view")).toBe(true);
  });

  it("hierarquia é cumulativa (viewer ⊂ member ⊂ admin ⊂ owner)", () => {
    const chain = ["viewer", "member", "admin", "owner"] as const;
    for (let i = 1; i < chain.length; i++) {
      for (const p of ROLE_PERMISSIONS[chain[i - 1]]) expect(ROLE_PERMISSIONS[chain[i]].has(p)).toBe(true);
    }
  });

  it("sem função não há permissão", () => {
    expect(can(null, "dashboard:view")).toBe(false);
  });

  it("acesso ao painel administrativo", () => {
    expect(canAccessAdminPanel("platform_admin")).toBe(true);
    expect(canAccessAdminPanel("platform_support")).toBe(true);
    expect(canAccessAdminPanel("none")).toBe(false);
    expect(canManagePlatform("platform_support")).toBe(false);
  });
});
