"use client";

import { TriangleAlert, Video } from "lucide-react";
import Image from "next/image";
import { useState, useTransition } from "react";

import { updateYoutubeUrl } from "@/actions/update-youtube-url";
import { Button, type ButtonVariant } from "@/components/atoms";
import { Dialog, ErrorAlert } from "@/components/molecules";
import { youtubeVideoId } from "@/lib/products/detail";

const YOUTUBE_HOSTS = ["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com", "youtu.be"];

/** Mesma regra da API: link http/https de um domínio do YouTube. */
function isYoutubeUrl(value: string) {
  try {
    const url = new URL(value);
    return (url.protocol === "http:" || url.protocol === "https:") && YOUTUBE_HOSTS.includes(url.hostname.toLowerCase());
  } catch {
    return false;
  }
}

type YoutubeUrlButtonProps = {
  productId: string;
  productName: string;
  /** Link atual; null quando o produto ainda não tem vídeo. */
  currentUrl: string | null;
  variant?: ButtonVariant;
};

/** Botão "Adicionar vídeo" / "Trocar vídeo" com o diálogo para colar o link do YouTube. */
export function YoutubeUrlButton({ productId, productName, currentUrl, variant = "secondary" }: YoutubeUrlButtonProps) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(currentUrl ?? "");
  const [serverErrors, setServerErrors] = useState<string[]>([]);
  const [saving, startSaving] = useTransition();

  const url = value.trim();
  const valid = url !== "" && isYoutubeUrl(url);
  const videoId = valid ? youtubeVideoId(url) : null;
  const inputError = url !== "" && !valid ? "Cole um link do YouTube (youtube.com ou youtu.be)." : null;

  function openDialog() {
    setValue(currentUrl ?? "");
    setServerErrors([]);
    setOpen(true);
  }

  function save(next: string | null) {
    startSaving(async () => {
      const result = await updateYoutubeUrl(productId, next);
      if (result.status === "error") setServerErrors(result.errors);
      else setOpen(false);
    });
  }

  return (
    <>
      <Button variant={variant} onClick={openDialog}>
        <Video aria-hidden strokeWidth={1.75} />
        {currentUrl ? "Trocar vídeo" : "Adicionar vídeo"}
      </Button>

      <Dialog
        open={open}
        size="lg"
        title={currentUrl ? "Trocar vídeo do YouTube" : "Adicionar vídeo do YouTube"}
        subtitle={productName}
        onClose={() => !saving && setOpen(false)}
        actions={
          <>
            {currentUrl && (
              <Button variant="danger-outline" className="mr-auto" disabled={saving} onClick={() => save(null)}>
                Remover vídeo
              </Button>
            )}
            <Button variant="secondary" disabled={saving} onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button disabled={saving || !valid || url === currentUrl} onClick={() => save(url)}>
              {saving ? "Salvando…" : "Salvar vídeo"}
            </Button>
          </>
        }
      >
        <div className="text-foreground">
          <label htmlFor={`youtube-${productId}`} className="mb-1.5 mt-[15px] block text-sm font-semibold">
            Link do vídeo
          </label>
          <input
            id={`youtube-${productId}`}
            type="url"
            inputMode="url"
            autoComplete="off"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
            aria-invalid={inputError ? true : undefined}
            className="h-10 w-full rounded-[7px] border border-strong bg-background px-[11px] text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-muted aria-invalid:border-error"
          />
          <p className="mt-1 text-xs text-muted">Aceita links do youtube.com e do youtu.be, inclusive Shorts.</p>
          {inputError && (
            <p role="alert" className="mt-1.5 text-xs text-error">
              {inputError}
            </p>
          )}

          {videoId && (
            <div className="mt-3 flex items-center gap-3 rounded-[7px] border border-line p-2">
              <Image
                src={`https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/mqdefault.jpg`}
                alt=""
                width={120}
                height={68}
                unoptimized
                className="h-[68px] w-[120px] shrink-0 rounded-md bg-sub object-cover"
              />
              <span className="text-xs text-muted">
                Vídeo reconhecido: <span className="font-mono text-foreground">{videoId}</span>
              </span>
            </div>
          )}

          <div className="mt-3 flex items-start gap-2 rounded-[7px] border border-current bg-warn-bg px-[11px] py-[9px] text-xs text-warn">
            <TriangleAlert aria-hidden className="mt-px size-4 shrink-0" strokeWidth={1.75} />
            <span>Se a aba Products da planilha tiver as colunas ReviewContent e YoutubeUrl, a próxima importação substitui este link.</span>
          </div>

          {serverErrors.length > 0 && (
            <div className="mt-3">
              <ErrorAlert title="Não foi possível salvar o vídeo" messages={serverErrors} />
            </div>
          )}
        </div>
      </Dialog>
    </>
  );
}
