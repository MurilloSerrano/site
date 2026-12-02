import { z } from "zod";

export const SEGMENTS = [
  "Clínica ou consultório",
  "Agência de marketing",
  "Loja ou e-commerce",
  "Restaurante ou cafeteria",
  "Prestador de serviços",
  "Outro",
] as const;

export const EMPLOYEE_RANGES = ["1–5", "6–20", "21–50", "51–200", "200+"] as const;

export const diagnosticSchema = z.object({
  segment: z.enum(SEGMENTS, { error: "Selecione o segmento." }),
  employees: z.enum(EMPLOYEE_RANGES, { error: "Selecione a quantidade de funcionários." }),
  systems: z.string().trim().min(2, "Liste ao menos um sistema utilizado.").max(1000),
  processes: z.string().trim().min(10, "Descreva os processos operacionais (mín. 10 caracteres).").max(4000),
  repetitiveTasks: z.string().trim().min(10, "Descreva as tarefas repetitivas (mín. 10 caracteres).").max(4000),
  painPoints: z.string().trim().min(10, "Descreva as principais dificuldades (mín. 10 caracteres).").max(4000),
  goals: z.string().trim().min(10, "Descreva os objetivos de automação (mín. 10 caracteres).").max(2000),
});

export type DiagnosticInput = z.infer<typeof diagnosticSchema>;

/** Formato esperado da resposta do agente (usado com saída estruturada da Claude API). */
export const diagnosticResultSchema = z.object({
  findings: z.array(
    z.object({
      problem: z.string(),
      opportunity: z.string(),
      solution: z.string(),
      tools: z.array(z.string()),
      complexity: z.enum(["baixa", "média", "alta"]),
      benefits: z.array(z.string()),
      risks: z.array(z.string()),
      nextSteps: z.array(z.string()),
    }),
  ),
});

export type DiagnosticResult = z.infer<typeof diagnosticResultSchema>;
