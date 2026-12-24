"use client";

import { Upload } from "lucide-react";
import { useRef, useState, type DragEvent } from "react";

type FileDropzoneProps = {
  /** Tipos aceitos no seletor de arquivo (atributo accept do input). */
  accept: string;
  /** Texto de ajuda abaixo, ex.: "Formato .xlsx · até 20 MB". */
  hint: string;
  disabled?: boolean;
  onFileSelected: (file: File) => void;
};

/** Área para arrastar e soltar um arquivo, com a opção de escolher pelo seletor. */
export function FileDropzone({ accept, hint, disabled = false, onFileSelected }: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function handleDrag(event: DragEvent<HTMLDivElement>, isOver: boolean) {
    event.preventDefault();
    if (!disabled) setDragging(isOver);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files[0];
    if (file && !disabled) onFileSelected(file);
  }

  return (
    <div
      onDragEnter={(event) => handleDrag(event, true)}
      onDragOver={(event) => handleDrag(event, true)}
      onDragLeave={(event) => handleDrag(event, false)}
      onDrop={handleDrop}
      className={`flex min-h-[158px] flex-col items-center justify-center gap-[7px] rounded-[9px] border-[1.5px] border-dashed p-5 text-center transition-colors ${
        dragging ? "border-foreground bg-sub" : "border-strong bg-background"
      }`}
    >
      <span className="mb-0.5 grid size-[38px] place-items-center rounded-[10px] border border-line bg-surface text-muted">
        <Upload aria-hidden className="size-5" strokeWidth={1.75} />
      </span>
      <strong className="font-semibold">Arraste e solte a planilha aqui</strong>
      <p className="text-muted">
        ou{" "}
        <button
          type="button"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          className="font-semibold text-foreground underline underline-offset-[3px] disabled:cursor-not-allowed disabled:opacity-50"
        >
          escolha um arquivo
        </button>
      </p>
      <span className="text-xs text-muted">{hint}</span>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onFileSelected(file);
          event.target.value = "";
        }}
      />
    </div>
  );
}
