import type { LucideIcon } from "lucide-react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type StatTone = "default" | "success" | "warning" | "destructive";

const toneStyles: Record<StatTone, string> = {
  default: "bg-primary/10 text-primary-light",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  destructive: "bg-destructive/10 text-destructive",
};

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
  footnote,
}: {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon: LucideIcon;
  tone?: StatTone;
  footnote?: React.ReactNode;
}) {
  return (
    <Card className="group p-4 transition-colors sm:p-5 hover:border-border-strong">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs leading-snug font-medium text-muted-foreground">{label}</p>
        <span className={cn("flex size-8 items-center justify-center rounded-lg", toneStyles[tone])}>
          <Icon className="size-4" aria-hidden />
        </span>
      </div>
      <p className="mt-3 text-xl font-semibold sm:text-2xl tracking-tight text-foreground tabular-nums">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
      {footnote ? <div className="mt-3 border-t border-border pt-3 text-[11px] text-muted-foreground">{footnote}</div> : null}
    </Card>
  );
}
