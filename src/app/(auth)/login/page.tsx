import type { Metadata } from "next";
import Link from "next/link";
import { FlaskConical } from "lucide-react";

import { LoginForm } from "@/components/auth/login-form";
import { Button } from "@/components/ui/button";
import { isDemoMode, isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = { title: "Entrar" };

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
  const configured = isSupabaseConfigured();
  const demo = isDemoMode();

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">Entrar</h1>
        <p className="text-sm text-muted-foreground">Acesse o painel da sua empresa.</p>
      </div>

      {error === "auth_unavailable" ? (
        <div role="alert" className="rounded-lg border border-destructive/25 bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
          A autenticação não está configurada neste ambiente. Contate o administrador da plataforma.
        </div>
      ) : null}

      {!configured ? (
        <div className="rounded-lg border border-warning/25 bg-warning/[0.06] px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
          <span className="font-medium text-warning">Supabase não configurado.</span> O login real será habilitado quando
          as variáveis <code className="text-foreground">NEXT_PUBLIC_SUPABASE_URL</code> e{" "}
          <code className="text-foreground">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> forem definidas.
        </div>
      ) : null}

      <LoginForm next={next} />

      {demo ? (
        <div className="space-y-3 border-t border-border pt-6">
          <p className="text-xs text-muted-foreground">Quer apenas conhecer a interface?</p>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" asChild>
              <Link href="/app">
                <FlaskConical /> Demo empresa
              </Link>
            </Button>
            <Button variant="secondary" asChild>
              <Link href="/admin">
                <FlaskConical /> Demo admin
              </Link>
            </Button>
          </div>
        </div>
      ) : null}

      <p className="text-center text-sm text-muted-foreground">
        Ainda não tem conta?{" "}
        <Link href="/register" className="font-medium text-primary-light hover:underline">
          Cadastre sua empresa
        </Link>
      </p>
    </div>
  );
}
