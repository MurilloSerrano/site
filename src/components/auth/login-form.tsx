"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";

import { signIn, type AuthFormState } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";

import { FormField, FormMessage } from "./form-field";

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(signIn, { status: "idle" });
  return (
    <form action={action} className="space-y-4" noValidate>
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <FormField id="email" label="E-mail" type="email" autoComplete="email" placeholder="voce@empresa.com.br" required error={state.fieldErrors?.email} />
      <FormField id="password" label="Senha" type="password" autoComplete="current-password" required error={state.fieldErrors?.password} />
      <FormMessage status={state.status} message={state.message} />
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? <Loader2 className="animate-spin" /> : null}
        Entrar
      </Button>
    </form>
  );
}
