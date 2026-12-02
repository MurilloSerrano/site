import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles, Stethoscope, Workflow } from "lucide-react";

import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { isDemoMode } from "@/lib/env";

const pillars = [
  {
    icon: Stethoscope,
    title: "Diagnóstico",
    text: "Mapeie processos, tarefas repetitivas e gargalos com apoio de IA.",
  },
  {
    icon: Workflow,
    title: "Automação",
    text: "Transforme recomendações em fluxos conectados a n8n, webhooks e APIs.",
  },
  {
    icon: CheckCircle2,
    title: "Aprovação",
    text: "Nenhuma ação externa sensível acontece sem a sua autorização.",
  },
  {
    icon: ShieldCheck,
    title: "Isolamento e LGPD",
    text: "Cada empresa em seu próprio ambiente, com permissões por função.",
  },
];

export const dynamic = "force-dynamic";

export default function HomePage() {
  const demo = isDemoMode();
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
        <Logo />
        <nav className="flex items-center gap-2">
          <Button variant="ghost" asChild>
            <Link href="/login">Entrar</Link>
          </Button>
          <Button asChild>
            <Link href="/register">Criar conta</Link>
          </Button>
        </nav>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-6 py-16">
        <div className="max-w-3xl space-y-6 animate-in fade-in-0 slide-in-from-bottom-2 duration-500">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-medium text-primary-light">
            <Sparkles className="size-3.5" aria-hidden />
            Agente de diagnóstico e automação de processos
          </span>
          <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
            {siteConfig.slogan}
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            O AutoPilot AI ajuda clínicas, agências, lojas, restaurantes e prestadores de serviço a encontrar tarefas
            repetitivas, planejar automações e acompanhar resultados — com você aprovando cada passo.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button size="lg" asChild>
              <Link href="/register">
                Começar agora <ArrowRight />
              </Link>
            </Button>
            {demo ? (
              <>
                <Button size="lg" variant="secondary" asChild>
                  <Link href="/app">Ver demo do cliente</Link>
                </Button>
                <Button size="lg" variant="ghost" asChild>
                  <Link href="/admin">Ver demo do admin</Link>
                </Button>
              </>
            ) : null}
          </div>
        </div>

        <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-xl border border-border bg-card p-5">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary-light">
                <Icon className="size-4" aria-hidden />
              </span>
              <h2 className="mt-4 text-sm font-semibold text-foreground">{title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-6 text-xs text-muted-foreground">
          <span>© 2026 {siteConfig.name}</span>
          <span>{siteConfig.slogan}</span>
        </div>
      </footer>
    </div>
  );
}
