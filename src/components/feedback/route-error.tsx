"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";

/** Estado de erro padrão das rotas: não exibe detalhes técnicos ao usuário. */
export function RouteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-destructive/20 bg-destructive/[0.04] px-6 py-16 text-center">
      <span className="flex size-11 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
        <AlertTriangle className="size-5" aria-hidden />
      </span>
      <div className="space-y-1">
        <h2 className="text-base font-semibold">Não foi possível carregar esta página</h2>
        <p className="text-sm text-muted-foreground">
          Tente novamente. Se o problema continuar, informe o código {error.digest ? <code>{error.digest}</code> : "exibido no log"} ao suporte.
        </p>
      </div>
      <Button variant="secondary" onClick={reset}>
        <RotateCcw /> Tentar novamente
      </Button>
    </div>
  );
}
