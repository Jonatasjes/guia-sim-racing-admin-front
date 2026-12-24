import { FileSpreadsheet, X } from "lucide-react";

import { IconButton } from "@/components/atoms";

type SelectedFileProps = {
  name: string;
  /** Tamanho em bytes. */
  size: number;
  /** Descrição do formato, ex.: "Excel (.xlsx)". */
  format: string;
  disabled?: boolean;
  onRemove: () => void;
};

function formatSize(bytes: number) {
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/** Arquivo escolhido, com nome, tamanho e botão de remover. */
export function SelectedFile({ name, size, format, disabled = false, onRemove }: SelectedFileProps) {
  return (
    <div className="flex items-center gap-[11px] rounded-lg border border-line px-3 py-[11px]">
      <span className="grid h-9 w-[33px] place-items-center rounded-md bg-sub text-muted">
        <FileSpreadsheet aria-hidden className="size-[18px]" strokeWidth={1.75} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="truncate font-semibold">{name}</div>
        <div className="text-xs text-muted">
          {formatSize(size)} · {format}
        </div>
      </div>
      <IconButton label="Remover arquivo" disabled={disabled} onClick={onRemove}>
        <X aria-hidden strokeWidth={1.75} />
      </IconButton>
    </div>
  );
}
