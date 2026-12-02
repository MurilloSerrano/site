import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { ROLE_PERMISSIONS } from "@/lib/permissions/roles";

/** Garante que a matriz do código e a semente da tabela roles (SQL) não divergem. */
describe("roles: código × migração", () => {
  const sql = readFileSync(join(process.cwd(), "supabase/migrations/20261202000000_initial_schema.sql"), "utf8");

  for (const [role, perms] of Object.entries(ROLE_PERMISSIONS)) {
    it(`${role} tem as mesmas permissões no SQL`, () => {
      const match = sql.match(new RegExp(`\\('${role}',[\\s\\S]*?array\\[([\\s\\S]*?)\\]\\)`));
      expect(match, `semente de ${role} não encontrada`).toBeTruthy();
      const fromSql = new Set([...match![1].matchAll(/'([^']+)'/g)].map((m) => m[1]));
      expect(fromSql).toEqual(new Set(perms));
    });
  }
});
