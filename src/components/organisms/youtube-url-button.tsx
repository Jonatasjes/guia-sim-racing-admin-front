"use client";

import { Video } from "lucide-react";
import { useState, useTransition } from "react";

import { updateYoutubeUrl } from "@/actions/update-youtube-url";
import { Button, type ButtonVariant } from "@/components/atoms";
import { Dialog, ErrorAlert, YoutubeUrlField } from "@/components/molecules";
import { isYoutubeUrl } from "@/lib/products/detail";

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
          <div className="mt-[15px]">
            <YoutubeUrlField id={`youtube-${productId}`} label="Link do vídeo" value={value} onChange={setValue} />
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
