export type ErrorGroupItem = {
  /** Linha da planilha; ausente em erros que valem para a aba toda. */
  line?: number;
  message: string;
};

type ErrorGroupProps = {
  title: string;
  items: ErrorGroupItem[];
  defaultOpen?: boolean;
};

const pluralize = (count: number) => `${count} ${count === 1 ? "erro" : "erros"}`;

/** Bloco que abre e fecha com os erros de um grupo (ex.: uma aba da planilha). */
export function ErrorGroup({ title, items, defaultOpen = false }: ErrorGroupProps) {
  return (
    <details open={defaultOpen} className="overflow-hidden rounded-lg border border-line">
      <summary className="cursor-pointer bg-sub px-3 py-2.5 font-semibold focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-muted">
        {title} — {pluralize(items.length)}
      </summary>
      <ul className="px-[13px] py-1">
        {items.map((item, index) => (
          <li key={`${item.line}-${index}`} className="border-b border-line py-[9px] text-[13px] last:border-0">
            {item.line !== undefined && (
              <>
                <span className="font-[650] text-error">Linha {item.line}</span> —{" "}
              </>
            )}
            {item.message}
          </li>
        ))}
      </ul>
    </details>
  );
}
