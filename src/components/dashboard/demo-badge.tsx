import { FlaskConical } from "lucide-react";

import { cn } from "@/lib/utils";

/** Selo obrigatório em qualquer conteúdo baseado em dados demonstrativos. */
export function DemoBadge({ className, label = "Dados demonstrativos" }: { className?: string; label?: string }) {
  return (
    <span
      title="Conteúdo fictício para visualização da interface. Não representa dados reais."
      className={cn(
        "inline-flex items-center gap-1 rounded-md border border-warning/30 bg-warning/10 px-2 py-0.5 text-[11px] font-medium text-warning",
        className,
      )}
    >
      <FlaskConical className="size-3" aria-hidden />
      {label}
    </span>
  );
}

export function DemoNotice({ children }: { children?: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-warning/20 bg-warning/[0.06] px-4 py-3 text-sm">
      <FlaskConical className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
      <p className="text-muted-foreground">
        <span className="font-medium text-warning">Ambiente demonstrativo.</span>{" "}
        {children ??
          "Os números e registros desta tela são fictícios e servem apenas para visualizar a experiência. Eles serão substituídos por dados reais quando o banco e as integrações forem conectados."}
      </p>
    </div>
  );
}
