"use client";

import { ArrowDown, ArrowUp, ImageIcon, TriangleAlert, X } from "lucide-react";
import { useState, useTransition } from "react";

import { addImages, type ImagesTarget } from "@/actions/add-images";
import { Button, type ButtonVariant } from "@/components/atoms";
import { Dialog, ErrorAlert, ProductThumbnail } from "@/components/molecules";
import { isHttpUrl } from "@/lib/products/detail";
import { formatImageLink } from "@/lib/utils/format-image-link";

// Mesmo limite da API (IMAGES_LIMIT).
const MAX_IMAGES = 20;

type AddImagesButtonProps = {
  target: ImagesTarget;
  id: string;
  /** Nome do produto ou da peça, mostrado no diálogo. */
  name: string;
  /** Imagens que já existem (já no formato de exibição); as novas entram depois delas. */
  currentUrls: string[];
  variant?: ButtonVariant;
};

/** Botão "Adicionar imagens" com o diálogo para colar links, conferir a ordem final e salvar. */
export function AddImagesButton({ target, id, name, currentUrls, variant = "secondary" }: AddImagesButtonProps) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [serverErrors, setServerErrors] = useState<string[]>([]);
  const [saving, startSaving] = useTransition();

  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const invalid = lines.filter((line) => !isHttpUrl(line));
  const newUrls = [...new Set(lines.filter(isHttpUrl))].filter((url) => !currentUrls.includes(formatImageLink(url)));
  const total = currentUrls.length + newUrls.length;

  const inputError = invalid.length
    ? "Link inválido. Use um endereço HTTP ou HTTPS completo."
    : total > MAX_IMAGES
      ? `Limite de ${MAX_IMAGES} imagens excedido (${currentUrls.length} já cadastradas).`
      : null;

  function close() {
    setOpen(false);
    setText("");
    setServerErrors([]);
  }

  // Reordenar e remover reescreve o texto, que é a única fonte da lista de links novos.
  function move(index: number, offset: number) {
    const next = [...newUrls];
    [next[index], next[index + offset]] = [next[index + offset], next[index]];
    setText(next.join("\n"));
  }

  function remove(index: number) {
    setText(newUrls.filter((_, position) => position !== index).join("\n"));
  }

  function save() {
    startSaving(async () => {
      const result = await addImages(target, id, newUrls);
      if (result.status === "error") setServerErrors(result.errors);
      else close();
    });
  }

  const preview = [...currentUrls.map((url) => ({ url, isNew: false })), ...newUrls.map((url) => ({ url, isNew: true }))];

  return (
    <>
      <Button variant={variant} onClick={() => setOpen(true)}>
        <ImageIcon aria-hidden strokeWidth={1.75} />
        Adicionar imagens
      </Button>

      <Dialog
        open={open}
        size="lg"
        title="Adicionar imagens"
        subtitle={name}
        onClose={() => !saving && close()}
        actions={
          <>
            <Button variant="secondary" disabled={saving} onClick={close}>
              Cancelar
            </Button>
            <Button disabled={saving || !!inputError || newUrls.length === 0} onClick={save}>
              {saving ? "Salvando…" : "Salvar imagens"}
            </Button>
          </>
        }
      >
        <div className="text-foreground">
          <label htmlFor={`urls-${target}-${id}`} className="mb-1.5 mt-[15px] block text-[13px] font-semibold">
            Links das imagens
          </label>
          <textarea
            id={`urls-${target}-${id}`}
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="https://exemplo.com/imagem.webp"
            aria-invalid={inputError ? true : undefined}
            className="min-h-[92px] w-full resize-y rounded-[7px] border border-strong bg-background p-[9px] font-mono text-[13px] leading-normal text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-muted"
          />
          <p className="text-xs text-muted">
            Cole um link por linha. As imagens novas entram depois das atuais. Máximo de {MAX_IMAGES} imagens.
          </p>
          {inputError && (
            <p role="alert" className="mt-1.5 text-xs text-error">
              {inputError}
            </p>
          )}

          <div className="mt-3 flex items-start gap-2 rounded-[7px] border border-current bg-warn-bg px-[11px] py-[9px] text-xs text-warn">
            <TriangleAlert aria-hidden className="mt-px size-4 shrink-0" strokeWidth={1.75} />
            <span>Se a aba da planilha tiver a coluna ImageUrls, a próxima importação substitui estas imagens.</span>
          </div>

          {preview.length > 0 && (
            <>
              <p className="mb-1.5 mt-[15px] text-[13px] font-semibold">Pré-visualização e ordem final</p>
              <ul className="grid gap-1.5">
                {preview.map((item, position) => {
                  const newIndex = position - currentUrls.length;
                  return (
                    <li key={`${item.url}-${position}`} className="flex items-center gap-2 rounded-[7px] border border-line p-1.5">
                      <ProductThumbnail src={item.isNew ? formatImageLink(item.url) : item.url} alt="" size={39} height={34} fit="contain" />
                      <span className="min-w-0 flex-1 truncate text-xs" title={item.url}>
                        {position === 0 && <b className="font-semibold">Principal · </b>}
                        {!item.isNew && <span className="text-muted">Atual · </span>}
                        {item.url}
                      </span>
                      {item.isNew && (
                        <span className="flex gap-1 [&_button]:grid [&_button]:size-7 [&_button]:place-items-center [&_button]:rounded-md [&_button]:border [&_button]:border-line [&_button]:bg-surface [&_button:disabled]:opacity-40 [&_svg]:size-3.5">
                          <button type="button" aria-label="Mover para cima" disabled={newIndex === 0} onClick={() => move(newIndex, -1)}>
                            <ArrowUp aria-hidden strokeWidth={1.75} />
                          </button>
                          <button type="button" aria-label="Mover para baixo" disabled={newIndex === newUrls.length - 1} onClick={() => move(newIndex, 1)}>
                            <ArrowDown aria-hidden strokeWidth={1.75} />
                          </button>
                          <button type="button" aria-label="Remover imagem" onClick={() => remove(newIndex)}>
                            <X aria-hidden strokeWidth={1.75} />
                          </button>
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </>
          )}

          {serverErrors.length > 0 && (
            <div className="mt-3">
              <ErrorAlert title="Não foi possível salvar as imagens" messages={serverErrors} />
            </div>
          )}
        </div>
      </Dialog>
    </>
  );
}
