import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { Heading, Skeleton, Text } from "@/components/atoms";
import { ChangePasswordForm } from "@/components/organisms";
import { checkToken, getSessionToken } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Trocar senha",
  robots: { index: false },
};

export default function PasswordPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[380px] rounded-lg" />}>
      <PasswordContent />
    </Suspense>
  );
}

async function PasswordContent() {
  // A sessão pode mudar a qualquer momento: confere sempre na hora, nunca no build.
  await connection();
  const isTemporary = (await checkToken(await getSessionToken())) === "password-change";

  return (
    <>
      <Heading size="2xl">{isTemporary ? "Crie sua senha" : "Trocar senha"}</Heading>
      <Text muted className="mt-1.5">
        {isTemporary ? "Você entrou com uma senha temporária. Escolha a definitiva para continuar." : "Informe a senha atual e escolha a nova."}
      </Text>
      <ChangePasswordForm isTemporary={isTemporary} />
    </>
  );
}
