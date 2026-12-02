import { Logo } from "@/components/layout/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_minmax(0,560px)]">
      <section className="relative hidden flex-col justify-between overflow-hidden border-r border-border bg-background-secondary p-10 lg:flex">
        <Logo />
        <div className="max-w-md space-y-4">
          <p className="text-3xl font-semibold tracking-tight text-foreground">
            Diagnóstico e automação de processos, com você no controle.
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            O AutoPilot AI identifica tarefas repetitivas, propõe automações e só executa o que você aprovar. Cada empresa
            opera em um ambiente isolado.
          </p>
        </div>
        <p className="text-xs text-muted-foreground">Automatize. Otimize. Evolua.</p>
      </section>
      <section className="flex flex-col px-6 py-10 sm:px-12">
        <div className="lg:hidden">
          <Logo />
        </div>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">{children}</div>
      </section>
    </div>
  );
}
