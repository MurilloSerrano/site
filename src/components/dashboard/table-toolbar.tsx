import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/select";

/**
 * Busca e filtro via query string (GET). Funciona sem JavaScript e o
 * filtro acontece no servidor — pronto para virar consulta SQL.
 */
export function TableToolbar({
  q,
  status,
  statusOptions,
  placeholder = "Buscar…",
  statusLabel = "Status",
}: {
  q?: string;
  status?: string;
  statusOptions?: { value: string; label: string }[];
  placeholder?: string;
  statusLabel?: string;
}) {
  return (
    <form method="get" className="flex flex-col gap-2 sm:flex-row sm:items-center" role="search">
      <div className="relative flex-1 sm:max-w-xs">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input name="q" defaultValue={q} placeholder={placeholder} className="pl-9" aria-label={placeholder} />
      </div>
      {statusOptions ? (
        <div className="sm:w-48">
          <NativeSelect name="status" defaultValue={status ?? ""} aria-label={statusLabel}>
            <option value="">Todos</option>
            {statusOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </NativeSelect>
        </div>
      ) : null}
      <Button type="submit" variant="secondary">
        Filtrar
      </Button>
    </form>
  );
}

export function matchesQuery(q: string | undefined, ...fields: (string | undefined | null)[]) {
  if (!q) return true;
  const needle = q.toLocaleLowerCase("pt-BR").trim();
  return fields.some((f) => f?.toLocaleLowerCase("pt-BR").includes(needle));
}
