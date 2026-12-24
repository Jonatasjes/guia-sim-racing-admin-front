"use client";

import { Upload } from "lucide-react";
import { startTransition, useActionState, useState } from "react";

import { importCatalog } from "@/actions/import-catalog";
import { Alert, Button, Card, Heading, ProgressBar, Text } from "@/components/atoms";
import { ErrorGroup, FileDropzone, ImportSummaryTable, SelectedFile } from "@/components/molecules";
import { groupCatalogErrors } from "@/lib/catalog-import/group-errors";
import type { ImportCatalogResult, ImportCatalogState } from "@/types/catalog-import";

const initialState: ImportCatalogState = { status: "idle" };

const ACCEPT = ".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

// Mesmo limite da API (MAX_FILE_SIZE no CatalogController).
const MAX_FILE_SIZE = 20 * 1024 * 1024;

const SUMMARY_LABELS: Record<keyof ImportCatalogResult, string> = {
  components: "Componentes",
  products: "Produtos",
  productComponents: "Composição dos produtos",
  compatibilities: "Compatibilidades",
};

const countLabel = (count: number) => `${count} ${count === 1 ? "erro encontrado" : "erros encontrados"}.`;

/** Envio da planilha do catálogo (arrastar e soltar ou escolher) e o resultado da importação. */
export function ImportCatalogForm() {
  const [state, dispatch, pending] = useActionState(importCatalog, initialState);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  // O resultado some ao trocar ou remover o arquivo, até a próxima importação.
  const [showResult, setShowResult] = useState(false);

  function selectFile(selected: File) {
    if (!selected.name.toLowerCase().endsWith(".xlsx") || selected.size > MAX_FILE_SIZE) {
      setFileError("Escolha um arquivo .xlsx de até 20 MB.");
      return;
    }

    setFileError(null);
    setShowResult(false);
    setFile(selected);
  }

  function removeFile() {
    setFile(null);
    setFileError(null);
    setShowResult(false);
  }

  function submit() {
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file, file.name);

    setShowResult(true);
    startTransition(() => dispatch(formData));
  }

  return (
    <div className="grid gap-[18px]">
      <Card aria-labelledby="upload-title">
        <div className="px-[21px] pb-3.5 pt-[19px] max-sm:px-3.5">
          <Heading level={2} id="upload-title">
            Planilha do catálogo
          </Heading>
        </div>

        <div className="px-[21px] pb-5 max-sm:px-3.5">
          <FileDropzone accept={ACCEPT} hint="Formato .xlsx · até 20 MB" disabled={pending} onFileSelected={selectFile} />

          {file && (
            <div className="mt-[13px]">
              <SelectedFile name={file.name} size={file.size} format="Excel (.xlsx)" disabled={pending} onRemove={removeFile} />
            </div>
          )}

          <div className="mt-[17px] flex items-center justify-between gap-3 border-t border-line pt-[15px]">
            <Text size="xs" muted>
              {pending ? "Pode levar alguns segundos." : "Validação antes de salvar"}
            </Text>
            <Button disabled={!file || pending} onClick={submit}>
              <Upload aria-hidden strokeWidth={1.75} />
              {pending ? "Importando…" : "Importar"}
            </Button>
          </div>

          {pending && (
            <div className="mt-3">
              <ProgressBar label="Importando a planilha" />
            </div>
          )}

          {fileError && (
            <p role="alert" className="mt-2 text-xs text-error">
              {fileError}
            </p>
          )}
        </div>
      </Card>

      <div aria-live="polite">
        {showResult && !pending && state.status !== "idle" && (
          <Card aria-labelledby="result-title" className="px-[21px] py-5 max-sm:px-3.5">
            <Heading level={2} id="result-title" className="mb-[13px]">
              Resultado da importação
            </Heading>
            {state.status === "success" ? <ImportSuccess result={state.result} /> : <ImportErrors errors={state.errors} />}
          </Card>
        )}
      </div>
    </div>
  );
}

function ImportSuccess({ result }: { result: ImportCatalogResult }) {
  const rows = (Object.keys(SUMMARY_LABELS) as (keyof ImportCatalogResult)[]).map((key) => ({
    label: SUMMARY_LABELS[key],
    summary: result[key],
  }));

  return (
    <div className="grid gap-[15px]">
      <Alert tone="success" title="Catálogo importado" description="Os dados foram validados e salvos com sucesso." />
      <ImportSummaryTable rows={rows} />
    </div>
  );
}

function ImportErrors({ errors }: { errors: string[] }) {
  const groups = groupCatalogErrors(errors);

  return (
    <div className="grid gap-2.5">
      <Alert tone="error" title="A importação não foi feita. Nada foi salvo." description={countLabel(errors.length)} />
      {groups.map((group, index) => (
        <ErrorGroup key={group.title} title={group.title} items={group.items} defaultOpen={index === 0} />
      ))}
    </div>
  );
}
