"use client";

import { Bookmark } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/atoms";
import { Dialog } from "@/components/molecules";
import { buildBookmarklet } from "@/lib/prices/capture";

/** "Configurar favorito": copia o código do favorito que lê o anúncio aberto na loja. */
export function BookmarkletButton() {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const [code, setCode] = useState("");

  function show() {
    // O favorito volta para o endereço em que o admin está aberto agora.
    setCode(buildBookmarklet(window.location.origin));
    setState("idle");
    setOpen(true);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setState("copied");
    } catch {
      setState("failed");
    }
  }

  return (
    <>
      <Button variant="secondary" onClick={show}>
        <Bookmark aria-hidden strokeWidth={1.75} />
        Configurar favorito
      </Button>
      <Dialog
        open={open}
        size="lg"
        title="Favorito “Salvar no Guia”"
        subtitle="Com o anúncio aberto na loja, um clique nele traz o preço para cá."
        onClose={() => setOpen(false)}
        actions={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Fechar
            </Button>
            <Button onClick={copy}>{state === "copied" ? "Código copiado" : "Copiar código"}</Button>
          </>
        }
      >
        <ol className="list-decimal space-y-1.5 pl-5 text-sm">
          <li>Copie o código no botão abaixo.</li>
          <li>Clique com o botão direito na barra de favoritos e escolha “Adicionar favorito”. No Firefox, Ctrl+Shift+B mostra a barra.</li>
          <li>No nome, use “Salvar no Guia”. Na URL, cole o código.</li>
          <li>Abra um anúncio e clique no favorito. Nada é salvo antes de você confirmar.</li>
        </ol>
        {state === "failed" && <p className="mt-3 text-sm text-error">O navegador não deixou copiar. Selecione o código abaixo e copie com Ctrl+C.</p>}
        <textarea
          readOnly
          aria-label="Código do favorito"
          rows={4}
          value={code}
          onFocus={(event) => event.target.select()}
          className="mt-3.5 w-full resize-none break-all rounded-[7px] border border-strong bg-background p-2.5 font-mono text-xs text-foreground"
        />
      </Dialog>
    </>
  );
}
