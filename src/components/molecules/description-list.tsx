export type DescriptionItem = { label: string; value: string };

type DescriptionListProps = {
  items: DescriptionItem[];
  /** "meta": duas colunas entre linhas; "spec": quadro cinza com até quatro colunas. */
  variant?: "meta" | "spec";
};

/** Pares de rótulo e valor (dados do produto, ficha técnica). */
export function DescriptionList({ items, variant = "meta" }: DescriptionListProps) {
  const layout =
    variant === "meta"
      ? "grid grid-cols-2 gap-x-[18px] gap-y-[11px] border-y border-line py-3.5"
      : "grid grid-cols-2 gap-x-4 gap-y-[13px] rounded-lg border border-line bg-background p-[13px] lg:grid-cols-4";

  return (
    <dl className={`m-0 ${layout}`}>
      {items.map((item) => (
        <div key={item.label} className="min-w-0">
          <dt className="text-xs text-muted">{item.label}</dt>
          <dd className="m-0 mt-0.5 break-words text-[13px] font-medium">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
