"use client";

import { Pencil, TriangleAlert } from "lucide-react";
import { useState, useTransition } from "react";

import { updateNotes } from "@/actions/update-notes";
import { Button, Card } from "@/components/atoms";
import { ErrorAlert } from "@/components/molecules";

// Mesmo limite da API (RequestUpdateProductNotesValidator).
const MAX_LENGTH = 10_000;

type OverviewSectionBodyProps = {
  productId: string;
  notes: string | null;
};

/** Visão geral do produto: texto simples, com edição ali mesmo (botão Editar → campo de texto). */
export function OverviewSectionBody({ productId, notes }: OverviewSectionBodyProps) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(notes ?? "");
  const [errors, setErrors] = useState<string[]>([]);
  const [saving, startSaving] = useTransition();

  const tooLong = value.length > MAX_LENGTH;
  const unchanged = value.trim() === (notes ?? "").trim();

  function startEditing() {
    setValue(notes ?? "");
    setErrors([]);
    setEditing(true);
  }

  function save() {
    startSaving(async () => {
      const result = await updateNotes(productId, value);
      if (result.status === "error") setErrors(result.errors);
      else setEditing(false);
    });
  }

  if (!editing) {
    return (
      <Card className="relative p-[17px] pr-28">
        <p className={`whitespace-pre-line leading-[1.7] ${notes ? "text-muted" : "italic text-muted"}`}>
          {notes || "Sem visão geral cadastrada."}
        </p>
        <Button variant="secondary" className="absolute right-3 top-3" onClick={startEditing}>
          <Pencil aria-hidden strokeWidth={1.75} />
          {notes ? "Editar" : "Escrever"}
        </Button>
      </Card>
    );
  }

  return (
    <Card className="p-[17px]">
      <label htmlFor={`overview-${productId}`} className="sr-only">
        Visão geral
      </label>
      <textarea
        id={`overview-${productId}`}
        autoFocus
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape" && !saving) setEditing(false);
          // Ctrl+Enter (ou Cmd+Enter) salva sem tirar a mão do teclado.
          if (event.key === "Enter" && (event.ctrlKey || event.metaKey) && !tooLong && !unchanged) save();
        }}
        rows={8}
        placeholder="Resumo do produto: o que vem na caixa, para quem é indicado, pontos fortes..."
        aria-invalid={tooLong ? true : undefined}
        className="w-full resize-y rounded-[7px] border border-strong bg-background p-3 text-sm leading-[1.7] text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-muted aria-invalid:border-error"
      />
      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <span>Texto simples: as quebras de linha são mantidas. Ctrl+Enter salva, Esc cancela.</span>
        <span className={`tabular-nums ${tooLong ? "text-error" : ""}`}>
          {value.length.toLocaleString("pt-BR")} / {MAX_LENGTH.toLocaleString("pt-BR")}
        </span>
      </div>

      <div className="mt-3 flex items-start gap-2 rounded-[7px] border border-current bg-warn-bg px-[11px] py-[9px] text-xs text-warn">
        <TriangleAlert aria-hidden className="mt-px size-4 shrink-0" strokeWidth={1.75} />
        <span>
          A coluna Notes da aba Products é obrigatória: a próxima importação substitui este texto pelo da planilha. Exporte a
          planilha antes de editar por lá.
        </span>
      </div>

      {errors.length > 0 && (
        <div className="mt-3">
          <ErrorAlert title="Não foi possível salvar a visão geral" messages={errors} />
        </div>
      )}

      <div className="mt-3 flex gap-2">
        <Button disabled={saving || tooLong || unchanged} onClick={save}>
          {saving ? "Salvando…" : "Salvar"}
        </Button>
        <Button variant="secondary" disabled={saving} onClick={() => setEditing(false)}>
          Cancelar
        </Button>
      </div>
    </Card>
  );
}
