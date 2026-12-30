"use client";

import { useState } from "react";

import { SetupEditor } from "./setup-editor";

const EMPTY = { title: "", slug: "", summary: "", content: "", status: "Draft" as const, platforms: [], products: [], options: [] };

/**
 * Formulário vazio. O Next mantém a tela em memória ao navegar: sem a chave nova, o próximo "Novo setup"
 * abriria preenchido com o que acabou de ser criado.
 */
export function NewSetupForm() {
  const [version, setVersion] = useState(0);

  return <SetupEditor key={version} setupId={null} initial={EMPTY} onCreated={() => setVersion((current) => current + 1)} />;
}
