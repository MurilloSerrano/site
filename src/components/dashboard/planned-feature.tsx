import { Clock } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

/**
 * Botão de ação ainda não disponível. Fica visível para comunicar o roadmap,
 * mas desabilitado e com explicação — nunca simula uma execução.
 */
export function PlannedAction({
  children,
  reason = "Disponível após a conexão com o banco de dados.",
  variant = "secondary",
  size = "default",
}: {
  children: React.ReactNode;
  reason?: string;
  variant?: "default" | "secondary" | "outline" | "ghost";
  size?: "default" | "sm";
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span tabIndex={0} className="inline-flex rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/60">
          <Button variant={variant} size={size} disabled aria-disabled>
            {children}
          </Button>
        </span>
      </TooltipTrigger>
      <TooltipContent>{reason}</TooltipContent>
    </Tooltip>
  );
}

export function PlannedBadge({ label = "Planejado" }: { label?: string }) {
  return (
    <Badge variant="secondary">
      <Clock aria-hidden />
      {label}
    </Badge>
  );
}
