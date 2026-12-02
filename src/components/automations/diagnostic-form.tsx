"use client";

import { useState } from "react";
import { CheckCircle2, ClipboardList, Info } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { diagnosticSchema, EMPLOYEE_RANGES, SEGMENTS, type DiagnosticInput } from "@/lib/validations/diagnostic";

type Errors = Partial<Record<keyof DiagnosticInput, string[]>>;

const TEXT_FIELDS: { name: keyof DiagnosticInput; label: string; placeholder: string }[] = [
  { name: "systems", label: "Sistemas utilizados", placeholder: "Ex.: Google Agenda, planilhas, WhatsApp Business, sistema de prontuário…" },
  { name: "processes", label: "Processos operacionais", placeholder: "Descreva como funciona o dia a dia: agendamento, atendimento, cobrança…" },
  { name: "repetitiveTasks", label: "Tarefas repetitivas", placeholder: "O que a equipe faz manualmente várias vezes por dia ou semana?" },
  { name: "painPoints", label: "Principais dificuldades", placeholder: "Onde há atrasos, erros, retrabalho ou perda de clientes?" },
  { name: "goals", label: "Objetivos de automação", placeholder: "O que você gostaria de alcançar nos próximos meses?" },
];

export function DiagnosticForm({ aiAvailable }: { aiAvailable: boolean }) {
  const [errors, setErrors] = useState<Errors>({});
  const [validated, setValidated] = useState<DiagnosticInput | null>(null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = diagnosticSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!parsed.success) {
      setErrors(parsed.error.flatten().fieldErrors as Errors);
      setValidated(null);
      return;
    }
    setErrors({});
    setValidated(parsed.data);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="segment">Segmento da empresa</Label>
          <NativeSelect id="segment" name="segment" defaultValue="" aria-invalid={Boolean(errors.segment)}>
            <option value="" disabled>
              Selecione
            </option>
            {SEGMENTS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </NativeSelect>
          {errors.segment ? <p className="text-xs text-destructive">{errors.segment[0]}</p> : null}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="employees">Quantidade de funcionários</Label>
          <NativeSelect id="employees" name="employees" defaultValue="" aria-invalid={Boolean(errors.employees)}>
            <option value="" disabled>
              Selecione
            </option>
            {EMPLOYEE_RANGES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </NativeSelect>
          {errors.employees ? <p className="text-xs text-destructive">{errors.employees[0]}</p> : null}
        </div>
      </div>

      {TEXT_FIELDS.map((f) => (
        <div key={f.name} className="space-y-1.5">
          <Label htmlFor={f.name}>{f.label}</Label>
          <Textarea id={f.name} name={f.name} placeholder={f.placeholder} rows={3} aria-invalid={Boolean(errors[f.name])} />
          {errors[f.name] ? <p className="text-xs text-destructive">{errors[f.name]![0]}</p> : null}
        </div>
      ))}

      <p className="flex items-start gap-2 text-xs text-muted-foreground">
        <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
        Evite incluir dados pessoais de clientes ou pacientes. Descreva processos, não pessoas (LGPD).
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit">
          <ClipboardList /> Validar e solicitar diagnóstico
        </Button>
      </div>

      {validated ? (
        <div role="status" className="rounded-xl border border-border-strong bg-background-secondary p-4 text-sm">
          <p className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="size-4 text-success" aria-hidden /> Informações válidas
          </p>
          <p className="mt-1 text-muted-foreground">
            {aiAvailable
              ? "Enviando para análise…"
              : "A análise pelo agente será feita quando a Claude API estiver configurada. Nenhum diagnóstico foi gerado e nada foi salvo."}
          </p>
        </div>
      ) : null}
    </form>
  );
}
