"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { updateReview } from "@/actions/update-review";
import { Button, ButtonLink } from "@/components/atoms";
import { ErrorAlert } from "@/components/molecules";
import { useUnsavedWarning } from "@/lib/hooks/use-unsaved-warning";

import { RichTextEditor } from "./rich-text-editor";

type ReviewEditorProps = {
  productId: string;
  /** Review atual em HTML (texto antigo já convertido em parágrafos). */
  initialHtml: string;
};

/** Editor do review do produto. */
export function ReviewEditor({ productId, initialHtml }: ReviewEditorProps) {
  const router = useRouter();
  const [html, setHtml] = useState<string | null>(initialHtml);
  const [dirty, setDirty] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [saving, startSaving] = useTransition();

  useUnsavedWarning(dirty);

  function save() {
    startSaving(async () => {
      const result = await updateReview(productId, html);
      if (result.status === "error") {
        setErrors(result.errors);
        return;
      }
      setDirty(false);
      router.push(`/admin/produtos/${productId}#review`);
      router.refresh();
    });
  }

  return (
    <div className="mt-6 grid gap-4">
      <RichTextEditor
        label="Texto do review"
        initialHtml={initialHtml}
        onChange={(value) => {
          setHtml(value);
          setDirty(true);
        }}
      />

      {errors.length > 0 && <ErrorAlert title="Não foi possível salvar o review" messages={errors} />}

      <div className="flex flex-wrap items-center gap-2">
        <Button disabled={saving || !dirty} onClick={save}>
          {saving ? "Salvando…" : "Salvar review"}
        </Button>
        <ButtonLink href={`/admin/produtos/${productId}#review`} variant="secondary">
          Cancelar
        </ButtonLink>
        <span className="text-xs text-muted">
          {dirty ? "Alterações não salvas." : "Sem alterações."} Deixar o texto vazio remove o review.
        </span>
      </div>
    </div>
  );
}
