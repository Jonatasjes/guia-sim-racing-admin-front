"use client";

import { ClipboardPaste } from "lucide-react";
import { useId, useState, useTransition, type ClipboardEvent } from "react";

import { importListings } from "@/actions/import-listings";
import { Button, Tag } from "@/components/atoms";
import { Dialog, ErrorAlert, fieldClassName } from "@/components/molecules";
import { formatPrice, formatSoldBy } from "@/lib/prices/format";
import { parseSheet } from "@/lib/prices/spreadsheet";
import type { ImportedListing, SheetRow } from "@/types/price";

type ImportListingsButtonProps = { productId: string; productName: string };

/** Linha da planilha com a resposta da API; sem ela, a linha não chegou a ser enviada. */
type PreviewRow = { sheet: SheetRow; result: ImportedListing | null };

/** "Colar planilha": lança os preços de várias lojas de uma vez, com uma prévia antes de gravar. */
export function ImportListingsButton(props: ImportListingsButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="secondary" className="min-h-[37px]" onClick={() => setOpen(true)}>
        <ClipboardPaste aria-hidden strokeWidth={1.75} />
        Colar planilha
      </Button>
      {open && <ImportListingsDialog {...props} onClose={() => setOpen(false)} />}
    </>
  );
}

function ImportListingsDialog({ productId, productName, onClose }: ImportListingsButtonProps & { onClose: () => void }) {
  const fieldId = useId();
  const [rows, setRows] = useState<PreviewRow[] | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [pending, startTransition] = useTransition();

  const valid = rows?.filter(({ result }) => result && result.status !== "Invalid").map(({ sheet }) => sheet) ?? [];

  function paste(event: ClipboardEvent<HTMLTextAreaElement>) {
    event.preventDefault();
    const sheet = parseSheet(event.clipboardData.getData("text/html"), event.clipboardData.getData("text/plain"));
    if (sheet.error !== null) {
      setErrors([sheet.error]);
      return;
    }

    setErrors([]);
    const sendable = sheet.rows.filter((row) => !row.skipped && row.errors.length === 0);

    startTransition(async () => {
      const response = sendable.length > 0 ? await importListings(productId, sendable, true) : ({ status: "success", rows: [] } as const);
      if (response.status === "error") {
        setErrors(response.errors);
        return;
      }
      const results = new Map(response.rows.map((row) => [row.line, row]));
      setRows(sheet.rows.map((row) => ({ sheet: row, result: results.get(row.line) ?? null })));
    });
  }

  function save() {
    startTransition(async () => {
      const response = await importListings(productId, valid, false);
      if (response.status === "error") setErrors(response.errors);
      else onClose();
    });
  }

  return (
    <Dialog
      open
      size={rows ? "xl" : "lg"}
      title="Colar planilha"
      subtitle={productName}
      onClose={() => !pending && onClose()}
      actions={
        <>
          {rows && (
            <Button
              variant="secondary"
              className="mr-auto"
              disabled={pending}
              onClick={() => {
                setRows(null);
                setErrors([]);
              }}
            >
              Colar de novo
            </Button>
          )}
          <Button variant="secondary" disabled={pending} onClick={onClose}>
            Cancelar
          </Button>
          {rows && (
            <Button disabled={pending || valid.length === 0} onClick={save}>
              {pending ? "Gravando…" : valid.length === 1 ? "Gravar 1 preço" : `Gravar ${valid.length} preços`}
            </Button>
          )}
        </>
      }
    >
      <div className="grid gap-3.5 pt-2 text-foreground">
        {rows ? (
          <PreviewTable rows={rows} />
        ) : (
          <div>
            <label htmlFor={fieldId} className="mb-1.5 block text-sm font-semibold">
              Tabela de preços
            </label>
            <textarea
              id={fieldId}
              rows={4}
              autoFocus
              value=""
              readOnly={pending}
              onChange={() => {}}
              onPaste={paste}
              placeholder={pending ? "Conferindo…" : "Clique aqui e cole (Ctrl+V)"}
              aria-describedby={`${fieldId}-note`}
              className={`${fieldClassName} h-auto! resize-none py-2.5`}
            />
            <p id={`${fieldId}-note`} className="mt-1 text-xs text-muted">
              Copie as linhas direto do Google Sheets, com o cabeçalho: Store, Seller, Cash Price, Installment Amount, Number of Installments,
              Product Link e Affiliate Link. A loja precisa estar cadastrada em Lojas. Nada é gravado antes de você conferir.
            </p>
          </div>
        )}
        {errors.length > 0 && <ErrorAlert title={rows ? "Nenhum preço foi gravado" : "Não foi possível ler a tabela"} messages={errors} />}
      </div>
    </Dialog>
  );
}

function PreviewTable({ rows }: { rows: PreviewRow[] }) {
  return (
    <div className="relative overflow-x-auto rounded-[7px] border border-line">
      <table className="w-full border-collapse whitespace-nowrap text-sm">
        <thead>
          <tr className="bg-sub text-left text-xs text-muted [&>th]:border-b [&>th]:border-line [&>th]:px-2.5 [&>th]:py-2.5 [&>th]:font-medium">
            <th>Linha</th>
            <th>Loja</th>
            <th className="text-right">À vista</th>
            <th className="text-right">Parcelado</th>
            <th>O que vai acontecer</th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {rows.map(({ sheet, result }) => {
            const soldBy = result?.soldBy ?? null;
            const outcome = outcomeOf(sheet, result);

            return (
              <tr key={sheet.line} className="align-top [&:not(:last-child)>td]:border-b [&>td]:border-line [&>td]:px-2.5 [&>td]:py-2.5">
                <td className="text-muted">{sheet.line}</td>
                <td className="whitespace-normal">
                  <span className="block font-semibold">{result?.sellerName ?? (sheet.store || sheet.soldBy || "—")}</span>
                  {result?.sellerName && soldBy && (
                    <span className="block text-xs text-muted">{formatSoldBy(result.sellerName, soldBy) ?? "vendido pelo próprio site"}</span>
                  )}
                  {sheet.affiliateUrl && result && result.status !== "Invalid" && <span className="block text-xs text-muted">Com link de afiliado</span>}
                </td>
                <td className="text-right font-semibold">{sheet.cashPrice === null ? "—" : formatPrice(sheet.cashPrice)}</td>
                <td className="text-right">
                  {sheet.installmentPrice && sheet.installmentCount
                    ? `${sheet.installmentCount}x de ${formatPrice(sheet.installmentPrice / sheet.installmentCount)}`
                    : "—"}
                </td>
                <td className="min-w-[220px] whitespace-normal">
                  <Tag tone={outcome.tone}>{outcome.label}</Tag>
                  {outcome.notes.map((note) => (
                    <span key={note} className="mt-1 block text-xs text-muted">
                      {note}
                    </span>
                  ))}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function outcomeOf(sheet: SheetRow, result: ImportedListing | null) {
  if (sheet.skipped) return { tone: "default", label: "Ignorada", notes: [sheet.skipped] } as const;
  if (!result || result.status === "Invalid") {
    return { tone: "warn", label: "Não será gravada", notes: result ? result.errors : sheet.errors } as const;
  }
  if (result.status === "New") return { tone: "success", label: "Anúncio novo", notes: ["Cria o anúncio e lança o preço."] } as const;

  return {
    tone: "success",
    label: "Já existe",
    notes: [result.isInactive ? "Lança o preço, mas o anúncio continua desativado." : "Só lança o preço."],
  } as const;
}
