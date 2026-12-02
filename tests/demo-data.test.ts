import { describe, expect, it } from "vitest";

import { demoAdminKpis, integrationCatalog, IS_DEMO_DATA } from "@/services/demo/data";

describe("dados demonstrativos", () => {
  it("são marcados como demonstrativos", () => {
    expect(IS_DEMO_DATA).toBe(true);
  });

  it("nenhuma integração aparece como conectada sem conexão real", () => {
    expect(integrationCatalog.some((i) => i.status === "connected")).toBe(false);
  });

  it("receita não é inventada sem integração financeira", () => {
    expect(demoAdminKpis.mrr).toBeNull();
  });
});
