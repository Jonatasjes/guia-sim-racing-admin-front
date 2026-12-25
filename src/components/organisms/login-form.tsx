"use client";

import { useActionState } from "react";

import { login } from "@/actions/login";
import { Button } from "@/components/atoms";
import { ErrorAlert, TextField } from "@/components/molecules";
import { NEXT_PARAM } from "@/lib/auth/routes";

/** E-mail e senha. `next` é a página para abrir depois de entrar. */
export function LoginForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(login, { errors: [], email: "" });

  return (
    <form action={formAction} className="mt-6 grid gap-4">
      <input type="hidden" name={NEXT_PARAM} value={next} />
      <TextField label="E-mail" name="email" type="email" autoComplete="username" required autoFocus defaultValue={state.email} />
      <TextField label="Senha" name="password" type="password" autoComplete="current-password" required />
      {state.errors.length > 0 && <ErrorAlert title="Não foi possível entrar" messages={state.errors} />}
      <Button type="submit" disabled={pending}>
        {pending ? "Entrando…" : "Entrar"}
      </Button>
    </form>
  );
}
