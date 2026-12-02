import { describe, expect, it } from "vitest";

import { registerSchema } from "@/lib/validations/auth";
import { chatMessageSchema } from "@/lib/validations/assistant";
import { diagnosticSchema } from "@/lib/validations/diagnostic";

describe("validações", () => {
  it("cadastro exige aceite da LGPD e senha com letra e número", () => {
    const base = { fullName: "Ana Ribeiro", companyName: "Clínica X", email: "ana@x.com", password: "senha1234" };
    expect(registerSchema.safeParse({ ...base, acceptTerms: true }).success).toBe(true);
    expect(registerSchema.safeParse({ ...base, acceptTerms: false }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, password: "somenteletras", acceptTerms: true }).success).toBe(false);
  });

  it("diagnóstico rejeita campos vazios e segmento inválido", () => {
    const ok = {
      segment: "Clínica ou consultório",
      employees: "6–20",
      systems: "Google Agenda",
      processes: "Agendamento por telefone e WhatsApp",
      repetitiveTasks: "Confirmar consultas um a um",
      painPoints: "Muitas faltas e retrabalho",
      goals: "Reduzir faltas pela metade",
    };
    expect(diagnosticSchema.safeParse(ok).success).toBe(true);
    expect(diagnosticSchema.safeParse({ ...ok, segment: "Mineradora" }).success).toBe(false);
    expect(diagnosticSchema.safeParse({ ...ok, goals: "" }).success).toBe(false);
  });

  it("mensagem do chat tem limite de tamanho", () => {
    expect(chatMessageSchema.safeParse({ message: "Olá" }).success).toBe(true);
    expect(chatMessageSchema.safeParse({ message: "   " }).success).toBe(false);
    expect(chatMessageSchema.safeParse({ message: "x".repeat(8001) }).success).toBe(false);
  });
});
