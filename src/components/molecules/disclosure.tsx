import type { ReactNode } from "react";

type DisclosureProps = {
  title: ReactNode;
  defaultOpen?: boolean;
  /** "section": bloco dentro de um card, com linha em cima; "box": caixinha com borda. */
  variant?: "section" | "box";
  children: ReactNode;
};

/** Conteúdo que abre e fecha (elemento <details>). */
export function Disclosure({ title, defaultOpen = false, variant = "section", children }: DisclosureProps) {
  const box = variant === "box";

  return (
    <details
      open={defaultOpen}
      className={box ? "mt-[9px] rounded-[7px] border border-line bg-surface p-2.5" : "mt-3.5 border-t border-line pt-3"}
    >
      <summary
        className={`cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-muted ${box ? "font-medium" : "text-[13px] font-semibold"}`}
      >
        {title}
      </summary>
      {children}
    </details>
  );
}
