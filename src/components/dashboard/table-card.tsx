import { Card } from "@/components/ui/card";

/** Moldura padrão para tabelas: barra de ferramentas + conteúdo + rodapé. */
export function TableCard({
  toolbar,
  children,
  footer,
}: {
  toolbar?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <Card className="overflow-hidden">
      {toolbar ? <div className="border-b border-border p-4">{toolbar}</div> : null}
      {children}
      {footer ? <div className="border-t border-border px-4 py-3 text-xs text-muted-foreground">{footer}</div> : null}
    </Card>
  );
}
