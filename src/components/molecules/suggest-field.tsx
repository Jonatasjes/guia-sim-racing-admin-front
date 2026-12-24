"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

import { fieldClassName } from "./text-field";

type SuggestFieldProps = {
  label: string;
  /** Texto de ajuda embaixo do campo. */
  hint?: string;
  /** Opções já existentes; o texto digitado não precisa ser uma delas. */
  options: string[];
  value: string;
  onChange: (value: string) => void;
  /** Aviso quando o que foi digitado ainda não existe, ex.: "Novo vendedor". */
  newLabel: string;
  maxLength?: number;
  className?: string;
};

/** Ignora maiúsculas e acentos: "simulacao" encontra "Simulação". */
const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .trim()
    .toLowerCase();

/** Campo de texto livre com lista de sugestões (combobox): dá para escolher uma opção ou digitar um valor novo. */
export function SuggestField({ label, hint, options, value, onChange, newLabel, maxLength, className = "" }: SuggestFieldProps) {
  const id = useId();
  const listId = `${id}-list`;
  const [open, setOpen] = useState(false);
  // Ao abrir mostra tudo, mesmo com o campo já preenchido; só filtra depois de digitar.
  const [typed, setTyped] = useState(false);
  const [focusIndex, setFocusIndex] = useState(-1);
  const listRef = useRef<HTMLDivElement>(null);

  const query = normalize(value);
  const items = typed && query ? options.filter((option) => normalize(option).includes(query)) : options;
  const isNew = typed && query !== "" && !options.some((option) => normalize(option) === query);
  const expanded = open && (items.length > 0 || isNew);

  useEffect(() => {
    if (focusIndex >= 0) listRef.current?.children[focusIndex]?.scrollIntoView({ block: "nearest" });
  }, [focusIndex]);

  function show() {
    setOpen(true);
    setTyped(false);
    setFocusIndex(-1);
  }

  function choose(option: string) {
    onChange(option);
    setOpen(false);
    setFocusIndex(-1);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) return show();
      const offset = event.key === "ArrowDown" ? 1 : -1;
      setFocusIndex((index) => Math.max(0, Math.min(items.length - 1, index + offset)));
    } else if (event.key === "Enter" && expanded && items[focusIndex]) {
      event.preventDefault();
      choose(items[focusIndex]);
    } else if (event.key === "Escape" && expanded) {
      // Fecha só a lista, não o diálogo em volta.
      event.preventDefault();
      setOpen(false);
    }
  }

  const optionId = (index: number) => `${listId}-${index}`;

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          role="combobox"
          aria-expanded={expanded}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={expanded && focusIndex >= 0 ? optionId(focusIndex) : undefined}
          aria-describedby={hint ? `${id}-note` : undefined}
          autoComplete="off"
          maxLength={maxLength}
          value={value}
          onChange={(event) => {
            onChange(event.target.value);
            setOpen(true);
            setTyped(true);
            setFocusIndex(-1);
          }}
          onFocus={show}
          onClick={() => !open && show()}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
          className={fieldClassName}
        />
        {expanded && (
          <div className="absolute inset-x-0 top-11 z-[5] rounded-[9px] border border-line bg-surface p-1 shadow-[0_5px_20px_#0002]">
            <div id={listId} ref={listRef} role="listbox" aria-label={label} className="max-h-[190px] overflow-auto">
              {items.map((option, index) => (
                <div
                  key={option}
                  id={optionId(index)}
                  role="option"
                  aria-selected={index === focusIndex}
                  // mousedown evita o blur do campo antes do clique.
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(option)}
                  onMouseEnter={() => setFocusIndex(index)}
                  className={`cursor-pointer rounded-md p-[7px] text-sm ${index === focusIndex ? "bg-sub" : ""}`}
                >
                  {option}
                </div>
              ))}
            </div>
            {isNew && (
              <p role="status" className="p-[7px] text-xs text-muted">
                {newLabel}: <span className="font-semibold text-foreground">{value.trim()}</span>
              </p>
            )}
          </div>
        )}
      </div>
      {hint && (
        <p id={`${id}-note`} className="mt-1 text-xs text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
