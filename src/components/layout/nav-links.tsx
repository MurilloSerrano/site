"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { adminNavigation, clientNavigation, panelMeta, type PanelKey } from "@/config/navigation";
import { cn } from "@/lib/utils";

function isActive(pathname: string, href: string, home: string) {
  if (href === home) return pathname === home;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function NavLinks({ panel, onNavigate }: { panel: PanelKey; onNavigate?: () => void }) {
  const pathname = usePathname();
  const sections = panel === "admin" ? adminNavigation : clientNavigation;
  const home = panelMeta[panel].home;

  return (
    <nav className="space-y-6" aria-label="Navegação principal">
      {sections.map((section, i) => (
        <div key={section.label ?? i} className="space-y-1">
          {section.label ? (
            <p className="px-3 pb-1 text-[10px] font-semibold tracking-[0.12em] text-muted-foreground/70 uppercase">
              {section.label}
            </p>
          ) : null}
          {section.items.map((item) => {
            const active = isActive(pathname, item.href, home);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                  active
                    ? "bg-primary/10 text-foreground"
                    : "text-muted-foreground hover:bg-white/[0.03] hover:text-foreground",
                )}
              >
                {active ? <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-primary" aria-hidden /> : null}
                <Icon
                  className={cn("size-4 shrink-0 transition-colors", active ? "text-primary-light" : "text-muted-foreground group-hover:text-foreground")}
                  aria-hidden
                />
                {item.title}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
