"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";

import { signUp, type AuthFormState } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";

import { FormField, FormMessage } from "./form-field";

export function RegisterForm() {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(signUp, { status: "idle" });
  return (
    <form action={action} className="space-y-4" noValidate>
      <FormField id="fullName" label="Seu nome" autoComplete="name" required error={state.fieldErrors?.fullName} />
      <FormField id="companyName" label="Empresa" autoComplete="organization" required error={state.fieldErrors?.companyName} />
      <FormField id="email" label="E-mail corporativo" type="email" autoComplete="email" required error={state.fieldErrors?.email} />
      <FormField id="password" label="Senha" type="password" autoComplete="new-password" required error={state.fieldErrors?.password} />
      <div className="space-y-1.5">
        <label className="flex items-start gap-2.5 text-xs leading-relaxed text-muted-foreground">
          <input type="checkbox" name="acceptTerms" className="mt-0.5 size-4 rounded border-input accent-primary" />
          <span>
            Li e aceito os termos de uso e a política de privacidade, incluindo o tratamento de dados pessoais conforme a
            LGPD. <span className="text-muted-foreground/70">(Documentos legais a publicar antes do lançamento.)</span>
          </span>
        </label>
        {state.fieldErrors?.acceptTerms ? <p className="text-xs text-destructive">{state.fieldErrors.acceptTerms[0]}</p> : null}
      </div>
      <FormMessage status={state.status} message={state.message} />
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? <Loader2 className="animate-spin" /> : null}
        Criar conta
      </Button>
    </form>
  );
}
