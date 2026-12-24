import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

type FilterSectionProps = {
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
};

/** Grupo de filtro que abre e fecha. */
export function FilterSection({ title, defaultOpen = false, children }: FilterSectionProps) {
  return (
    <details open={defaultOpen} className="group border-b border-line px-[15px] py-3 last:border-0">
      <summary className="flex cursor-pointer list-none items-center justify-between font-semibold focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-muted [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown aria-hidden className="size-4 -rotate-90 text-muted transition-transform group-open:rotate-0" strokeWidth={1.75} />
      </summary>
      <div className="mt-2.5">{children}</div>
    </details>
  );
}
