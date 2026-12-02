import type { Metadata } from "next";
import Link from "next/link";

import { RegisterForm } from "@/components/auth/register-form";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = { title: "Criar conta" };

export const dynamic = "force-dynamic";

export default function RegisterPage() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">Cadastre sua empresa</h1>
        <p className="text-sm text-muted-foreground">
          Crie o ambiente da sua empresa. Os dados ficam isolados e acessíveis apenas aos membros que você convidar.
        </p>
      </div>
      {!isSupabaseConfigured() ? (
        <div className="rounded-lg border border-warning/25 bg-warning/[0.06] px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
          <span className="font-medium text-warning">Cadastro indisponível neste ambiente:</span> o Supabase ainda não foi
          configurado. O formulário valida os dados, mas não cria contas.
        </div>
      ) : null}
      <RegisterForm />
      <p className="text-center text-sm text-muted-foreground">
        Já tem conta?{" "}
        <Link href="/login" className="font-medium text-primary-light hover:underline">
          Entrar
        </Link>
      </p>
    </div>
  );
}
