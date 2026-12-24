"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Campo de texto ligado a um valor externo (ex.: um parâmetro da URL): mostra o que é
 * digitado na hora e só avisa `onCommit` depois de uma pausa na digitação. Se o valor
 * externo mudar por outro motivo (ex.: "Limpar filtros"), o campo acompanha.
 */
export function useDebouncedField(externalValue: string, onCommit: (value: string) => void, delay = 400) {
  const [value, setValue] = useState(externalValue);
  const [previousExternal, setPreviousExternal] = useState(externalValue);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  if (externalValue !== previousExternal) {
    setPreviousExternal(externalValue);
    if (externalValue !== value.trim()) setValue(externalValue);
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  function change(next: string) {
    setValue(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onCommit(next.trim()), delay);
  }

  return [value, change] as const;
}
