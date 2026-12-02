import Link from "next/link";
import { Building2, ShieldCheck } from "lucide-react";

import type { PanelKey } from "@/config/navigation";
import { cn } from "@/lib/utils";

/** Alterna entre o painel do cliente e o administrativo (só aparece para quem tem acesso aos dois). */
export function PanelSwitcher({ current, canAccessAdmin }: { current: PanelKey; canAccessAdmin: boolean }) {
  if (!canAccessAdmin) return null;
  const options = [
    { key: "app" as const, href: "/app", label: "Empresa", icon: Building2 },
    { key: "admin" as const, href: "/admin", label: "Admin", icon: ShieldCheck },
  ];
  return (
    <div className="grid grid-cols-2 gap-1 rounded-lg border border-border bg-background p-1" role="tablist" aria-label="Alternar painel">
      {options.map((opt) => {
        const active = opt.key === current;
        const Icon = opt.icon;
        return (
          <Link
            key={opt.key}
            href={opt.href}
            role="tab"
            aria-selected={active}
            className={cn(
              "flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
              active ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className="size-3.5" aria-hidden />
            {opt.label}
          </Link>
        );
      })}
    </div>
  );
}
