"use client";

import { useActionState } from "react";

import { changePassword } from "@/actions/change-password";
import { Button, ButtonLink } from "@/components/atoms";
import { ErrorAlert, TextField } from "@/components/molecules";
import { HOME_PATH, LOGOUT_PATH } from "@/lib/auth/routes";

/** Senha atual, nova e confirmação. Com senha temporária, a única saída sem trocar é sair da conta. */
export function ChangePasswordForm({ isTemporary }: { isTemporary: boolean }) {
  const [state, formAction, pending] = useActionState(changePassword, { errors: [] });

  return (
    <>
      <form action={formAction} className="mt-6 grid gap-4">
        <TextField
          label={isTemporary ? "Senha temporária" : "Senha atual"}
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          required
          autoFocus
        />
        <TextField
          label="Nova senha"
          name="newPassword"
          type="password"
          autoComplete="new-password"
          hint="Pelo menos 12 caracteres."
          minLength={12}
          required
        />
        <TextField label="Repita a nova senha" name="confirmation" type="password" autoComplete="new-password" required />
        {state.errors.length > 0 && <ErrorAlert title="Não foi possível trocar a senha" messages={state.errors} />}
        <Button type="submit" disabled={pending}>
          {pending ? "Salvando…" : "Salvar nova senha"}
        </Button>
      </form>
      {isTemporary ? (
        <form action={LOGOUT_PATH} method="post" className="mt-2.5 grid">
          <Button type="submit" variant="secondary">
            Sair
          </Button>
        </form>
      ) : (
        <ButtonLink href={HOME_PATH} variant="secondary" className="mt-2.5 w-full">
          Cancelar
        </ButtonLink>
      )}
    </>
  );
}
