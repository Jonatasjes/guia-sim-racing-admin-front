"use client";

import { KeyRound, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef } from "react";

import { ActionMenu } from "@/components/molecules";
import { LOGOUT_PATH, PASSWORD_PATH } from "@/lib/auth/routes";

/** Trocar senha e sair. O sair é um envio de formulário comum: recarrega tudo e limpa o que o navegador guardou. */
export function AccountMenu() {
  const router = useRouter();
  const logoutForm = useRef<HTMLFormElement>(null);

  return (
    <>
      <ActionMenu
        label="Sua conta"
        items={[
          { label: "Trocar senha", icon: <KeyRound aria-hidden strokeWidth={1.75} />, onSelect: () => router.push(PASSWORD_PATH) },
          { label: "Sair", icon: <LogOut aria-hidden strokeWidth={1.75} />, onSelect: () => logoutForm.current?.requestSubmit() },
        ]}
      />
      <form ref={logoutForm} action={LOGOUT_PATH} method="post" hidden />
    </>
  );
}
