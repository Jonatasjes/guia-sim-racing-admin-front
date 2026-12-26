"use client";

import { ArrowDown, ArrowUp, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { deleteComparison } from "@/actions/delete-comparison";
import { saveComparison } from "@/actions/save-comparison";
import { Button, ButtonLink, Card, IconButton, Tag } from "@/components/atoms";
import { Dialog, ErrorAlert, ProductThumbnail, YoutubeUrlField } from "@/components/molecules";
import { useUnsavedWarning } from "@/lib/hooks/use-unsaved-warning";
import { COMPARISON_STATUS_LABELS, PRODUCT_TYPE_LABELS } from "@/lib/products/labels";
import { formatImageLink } from "@/lib/utils/format-image-link";
import type { ComparisonStatus } from "@/types/comparison";
import type { ProductRow, ProductType } from "@/types/product";

import { ProductPicker } from "./product-picker";
import { RichTextEditor } from "./rich-text-editor";

// Mesmos limites da API (RequestComparisonValidator e ComparisonSlug).
const TITLE_MAX_LENGTH = 200;
const SUMMARY_MAX_LENGTH = 500;
const SLUG_MAX_LENGTH = 150;

const FIELD =
  "w-full rounded-[7px] border border-strong bg-background px-[11px] text-sm text-foreground placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-muted";
const LABEL = "mb-1.5 block text-sm font-semibold";
const HINT = "mt-1 text-xs text-muted";

type ComparisonEditorProps = {
  /** Produto da página de onde a edição foi aberta. Ele define o tipo e não pode ser removido. */
  productId: string;
  productType: ProductType;
  /** Null ao criar. */
  comparisonId: string | null;
  initial: {
    title: string;
    slug: string;
    summary: string;
    content: string;
    youtubeUrl: string;
    status: ComparisonStatus;
    products: ProductRow[];
  };
};

/** Formulário da comparação: produtos, título, resumo, vídeo e texto. */
export function ComparisonEditor({ productId, productType, comparisonId, initial }: ComparisonEditorProps) {
  const router = useRouter();
  const [title, setTitle] = useState(initial.title);
  const [slug, setSlug] = useState(initial.slug);
  const [summary, setSummary] = useState(initial.summary);
  const [content, setContent] = useState<string | null>(initial.content || null);
  const [youtubeUrl, setYoutubeUrl] = useState(initial.youtubeUrl);
  const [products, setProducts] = useState(initial.products);
  const [dirty, setDirty] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [saving, startSaving] = useTransition();
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleteErrors, setDeleteErrors] = useState<string[]>([]);
  const [deleting, startDelete] = useTransition();

  useUnsavedWarning(dirty);

  const published = initial.status === "Published";
  const backHref = `/admin/produtos/${productId}#comparacoes`;

  /** Envolve um setter para marcar que há alterações não salvas. */
  function edit<T>(set: (value: T) => void) {
    return (value: T) => {
      set(value);
      setDirty(true);
    };
  }

  const changeProducts = edit(setProducts);

  function move(index: number, offset: number) {
    const next = [...products];
    [next[index], next[index + offset]] = [next[index + offset], next[index]];
    changeProducts(next);
  }

  function leave() {
    setDirty(false);
    router.push(backHref);
    router.refresh();
  }

  function save(status: ComparisonStatus) {
    startSaving(async () => {
      const result = await saveComparison(comparisonId, {
        title,
        slug,
        summary,
        content,
        youtubeUrl,
        status,
        productIds: products.map((product) => product.id),
      });
      if (result.status === "error") setErrors(result.errors);
      else leave();
    });
  }

  function confirmDelete() {
    if (!comparisonId) return;
    startDelete(async () => {
      const result = await deleteComparison(comparisonId);
      if (result.status === "error") setDeleteErrors(result.errors);
      else leave();
    });
  }

  return (
    <div className="mt-6 grid gap-5">
      {/* overflow-visible: a lista de sugestões da busca passa da borda do card. */}
      <Card className="grid gap-5 overflow-visible p-[18px]">
        <div>
          <label htmlFor="comparison-product" className={LABEL}>
            Produtos ({products.length})
          </label>
          <ol className="mb-2.5 grid gap-1.5">
            {products.map((product, index) => (
              <li key={product.id} className="flex items-center gap-2.5 rounded-lg border border-line p-[7px]">
                <ProductThumbnail src={product.imageUrl && formatImageLink(product.imageUrl)} alt="" size={46} height={40} fit="contain" />
                <span className="min-w-0 flex-1">
                  <b className="block text-sm font-semibold">{product.name}</b>
                  <span className="block break-all font-mono text-xs text-muted">{product.sku}</span>
                </span>
                {product.productType !== productType && <Tag>{PRODUCT_TYPE_LABELS[product.productType]}</Tag>}
                {product.id === productId && <Tag>Este produto</Tag>}
                <span className="flex">
                  <IconButton label={`Mover ${product.name} para cima`} disabled={index === 0} onClick={() => move(index, -1)}>
                    <ArrowUp aria-hidden strokeWidth={1.75} />
                  </IconButton>
                  <IconButton
                    label={`Mover ${product.name} para baixo`}
                    disabled={index === products.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    <ArrowDown aria-hidden strokeWidth={1.75} />
                  </IconButton>
                  <IconButton
                    label={`Remover ${product.name}`}
                    disabled={product.id === productId}
                    onClick={() => changeProducts(products.filter((item) => item.id !== product.id))}
                  >
                    <X aria-hidden strokeWidth={1.75} />
                  </IconButton>
                </span>
              </li>
            ))}
          </ol>
          <ProductPicker
            // A chave nova limpa a busca depois de cada produto adicionado.
            key={products.length}
            inputId="comparison-product"
            productType={productType}
            excludeIds={products.map((product) => product.id)}
            onSelect={(product) => changeProducts([...products, product])}
          />
          <p className={HINT}>
            Só aparecem produtos do tipo {PRODUCT_TYPE_LABELS[productType]}. Adicione quantos quiser; a ordem da lista é a ordem no site.
          </p>
        </div>

        <div>
          <label htmlFor="comparison-title" className={LABEL}>
            Título
          </label>
          <input
            id="comparison-title"
            value={title}
            maxLength={TITLE_MAX_LENGTH}
            onChange={(event) => edit(setTitle)(event.target.value)}
            placeholder="Moza R5 ou R9: qual vale mais a pena?"
            className={`${FIELD} h-10`}
          />
        </div>

        <div>
          <label htmlFor="comparison-summary" className={LABEL}>
            Resumo <span className="font-normal text-muted">(opcional)</span>
          </label>
          <textarea
            id="comparison-summary"
            value={summary}
            rows={2}
            maxLength={SUMMARY_MAX_LENGTH}
            onChange={(event) => edit(setSummary)(event.target.value)}
            placeholder="Uma ou duas frases para o card na página dos produtos."
            className={`${FIELD} resize-y py-2 leading-[1.6]`}
          />
          <p className={`${HINT} text-right tabular-nums`}>
            {summary.length} / {SUMMARY_MAX_LENGTH}
          </p>
        </div>

        <div>
          <label htmlFor="comparison-slug" className={LABEL}>
            Endereço no site <span className="font-normal text-muted">(opcional)</span>
          </label>
          <input
            id="comparison-slug"
            value={slug}
            maxLength={SLUG_MAX_LENGTH}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => edit(setSlug)(event.target.value)}
            placeholder="moza-r5-vs-r9"
            className={`${FIELD} h-10 font-mono`}
          />
          <p className={HINT}>
            {comparisonId
              ? "Mudar o endereço quebra os links já divulgados."
              : "Letras minúsculas sem acento, números e hífens. Vazio: é criado a partir do título."}
          </p>
        </div>

        <YoutubeUrlField
          id="comparison-youtube"
          label={
            <>
              Vídeo do YouTube <span className="font-normal text-muted">(opcional)</span>
            </>
          }
          value={youtubeUrl}
          onChange={edit(setYoutubeUrl)}
        />
      </Card>

      <div>
        <h2 className={LABEL}>Texto da comparação</h2>
        <RichTextEditor label="Texto da comparação" initialHtml={initial.content} onChange={edit(setContent)} />
      </div>

      {errors.length > 0 && <ErrorAlert title="Não foi possível salvar a comparação" messages={errors} />}

      <div className="flex flex-wrap items-center gap-2">
        {published ? (
          <>
            <Button disabled={saving || !dirty} onClick={() => save("Published")}>
              {saving ? "Salvando…" : "Salvar"}
            </Button>
            <Button variant="secondary" disabled={saving} onClick={() => save("Draft")}>
              Voltar para rascunho
            </Button>
          </>
        ) : (
          <>
            <Button disabled={saving} onClick={() => save("Published")}>
              {saving ? "Salvando…" : "Publicar"}
            </Button>
            <Button variant="secondary" disabled={saving || !dirty} onClick={() => save("Draft")}>
              Salvar rascunho
            </Button>
          </>
        )}
        <ButtonLink href={backHref} variant="secondary">
          Cancelar
        </ButtonLink>
        <span className="text-xs text-muted">
          {comparisonId && `${COMPARISON_STATUS_LABELS[initial.status]}. `}
          {dirty ? "Alterações não salvas." : "Sem alterações."}
        </span>
        {comparisonId && (
          <Button variant="danger-outline" className="ml-auto" disabled={saving} onClick={() => setConfirmingDelete(true)}>
            Excluir comparação
          </Button>
        )}
      </div>

      <Dialog
        open={confirmingDelete}
        title="Excluir esta comparação?"
        onClose={() => !deleting && setConfirmingDelete(false)}
        actions={
          <>
            <Button variant="secondary" disabled={deleting} onClick={() => setConfirmingDelete(false)}>
              Cancelar
            </Button>
            <Button variant="danger" disabled={deleting} onClick={confirmDelete}>
              {deleting ? "Excluindo…" : "Excluir"}
            </Button>
          </>
        }
      >
        <p>O texto será apagado e ela sai da página de todos os produtos comparados. Os produtos continuam no catálogo.</p>
        {deleteErrors.length > 0 && (
          <div className="mt-3">
            <ErrorAlert title="Não foi possível excluir" messages={deleteErrors} />
          </div>
        )}
      </Dialog>
    </div>
  );
}
