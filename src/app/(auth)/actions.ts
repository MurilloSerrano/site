"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { isSupabaseConfigured } from "@/lib/env";
import { rateLimit } from "@/lib/security/rate-limit";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { loginSchema, registerSchema } from "@/lib/validations/auth";

export interface AuthFormState {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
}

const UNAVAILABLE: AuthFormState = {
  status: "error",
  message:
    "A autenticação ainda não está disponível: o Supabase não foi configurado neste ambiente. Use o modo demonstração para navegar.",
};

async function clientKey(prefix: string) {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  return `${prefix}:${ip}`;
}

export async function signIn(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { status: "error", message: "Revise os campos destacados.", fieldErrors: parsed.error.flatten().fieldErrors };
  }
  if (!isSupabaseConfigured()) return UNAVAILABLE;

  const limited = rateLimit(await clientKey("login"), { limit: 5, windowMs: 60_000 });
  if (!limited.ok) return { status: "error", message: "Muitas tentativas. Aguarde um minuto e tente novamente." };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase!.auth.signInWithPassword(parsed.data);
  // Mensagem genérica: não revela se o e-mail existe.
  if (error) return { status: "error", message: "E-mail ou senha inválidos." };

  const next = formData.get("next");
  redirect(typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/app");
}

export async function signUp(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = registerSchema.safeParse({
    ...Object.fromEntries(formData),
    acceptTerms: formData.get("acceptTerms") === "on",
  });
  if (!parsed.success) {
    return { status: "error", message: "Revise os campos destacados.", fieldErrors: parsed.error.flatten().fieldErrors };
  }
  if (!isSupabaseConfigured()) return UNAVAILABLE;

  const limited = rateLimit(await clientKey("signup"), { limit: 3, windowMs: 10 * 60_000 });
  if (!limited.ok) return { status: "error", message: "Muitas tentativas de cadastro. Tente novamente mais tarde." };

  const supabase = await createSupabaseServerClient();
  const origin = (await headers()).get("origin") ?? process.env.NEXT_PUBLIC_APP_URL ?? "";
  const { error } = await supabase!.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${origin}/app`,
      // Lidos pelo gatilho handle_new_user (migração) para criar perfil, organização e vínculo.
      data: { full_name: parsed.data.fullName, company_name: parsed.data.companyName },
    },
  });
  if (error) return { status: "error", message: "Não foi possível concluir o cadastro. Verifique os dados e tente novamente." };

  return { status: "success", message: "Cadastro recebido. Confirme seu e-mail para acessar a plataforma." };
}

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  await supabase?.auth.signOut();
  redirect("/login");
}
