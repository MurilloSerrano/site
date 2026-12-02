import { AlertTriangle, Info, XCircle } from "lucide-react";

import { cn, formatDateTime } from "@/lib/utils";
import type { ActivityItem } from "@/types/domain";

const LEVEL = {
  info: { icon: Info, className: "bg-primary/10 text-primary-light", label: "Informação" },
  warning: { icon: AlertTriangle, className: "bg-warning/10 text-warning", label: "Atenção" },
  error: { icon: XCircle, className: "bg-destructive/10 text-destructive", label: "Erro" },
} as const;

export function ActivityList({ items }: { items: ActivityItem[] }) {
  return (
    <ol className="space-y-1">
      {items.map((item) => {
        const level = LEVEL[item.level];
        const Icon = level.icon;
        return (
          <li key={item.id} className="flex gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-white/[0.02]">
            <span className={cn("mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg", level.className)}>
              <Icon className="size-3.5" aria-label={level.label} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">{item.title}</p>
              <p className="truncate text-xs text-muted-foreground">{item.description}</p>
            </div>
            <time dateTime={item.at} className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
              {formatDateTime(item.at)}
            </time>
          </li>
        );
      })}
    </ol>
  );
}
