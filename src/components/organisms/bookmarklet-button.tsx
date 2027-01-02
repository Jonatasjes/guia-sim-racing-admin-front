"use client";

import { Bookmark } from "lucide-react";
import { useId, useState } from "react";

import { Button } from "@/components/atoms";
import { Dialog, fieldClassName } from "@/components/molecules";
import { buildBookmarklet, STORE_BOOKMARKLETS } from "@/lib/prices/bookmarklets";

/** "Configurar favorito": copia o código do favorito que lê o anúncio aberto na loja escolhida. */
export function BookmarkletButton() {
  const storeFieldId = useId();
  const [open, setOpen] = useState(false);
  const [store, setStore] = useState(STORE_BOOKMARKLETS[0]);
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const [origin, setOrigin] = useState("");
  const code = buildBookmarklet(store, origin);

  function show() {
    // O favorito volta para o endereço em que o admin está aberto agora.
    setOrigin(window.location.origin);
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
        title="Configurar favorito"
        subtitle="Com o produto aberto na loja, um clique nele traz o preço para cá. Cada loja tem o seu."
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
        <label htmlFor={storeFieldId} className="mb-1.5 block text-sm font-semibold text-foreground">
          Loja
        </label>
        <select
          id={storeFieldId}
          value={store.id}
          onChange={(event) => {
            setStore(STORE_BOOKMARKLETS.find(({ id }) => id === event.target.value) ?? STORE_BOOKMARKLETS[0]);
            setState("idle");
          }}
          className={`${fieldClassName} mb-3.5`}
        >
          {STORE_BOOKMARKLETS.map(({ id, storeName }) => (
            <option key={id} value={id}>
              {storeName}
            </option>
          ))}
        </select>
        <ol className="list-decimal space-y-1.5 pl-5 text-sm">
          <li>Copie o código no botão abaixo.</li>
          <li>Clique com o botão direito na barra de favoritos e escolha “Adicionar favorito”. No Firefox, Ctrl+Shift+B mostra a barra.</li>
          <li>No nome, use “{store.bookmarkName}”. Na URL, cole o código.</li>
          <li>Abra um produto da loja {store.storeName} e clique no favorito. Nada é salvo antes de você confirmar.</li>
        </ol>
        {store.note && <p className="mt-3 text-sm text-warn">{store.note}</p>}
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
