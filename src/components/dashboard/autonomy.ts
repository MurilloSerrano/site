import type { AutonomyLevel } from "@/types/domain";

export const AUTONOMY_LABELS: Record<AutonomyLevel, { label: string; description: string }> = {
  consultive: { label: "Consultivo", description: "Analisa e recomenda. Não prepara nem executa ações." },
  assisted: { label: "Assistido", description: "Prepara a solução e aguarda aprovação para executar." },
  authorized_autonomous: {
    label: "Autônomo autorizado",
    description: "Executa apenas tarefas previamente autorizadas, dentro de limites definidos.",
  },
};
