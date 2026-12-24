import type { ReactNode } from "react";

type HeadingProps = {
  /** 1 para o título da página, 2 para o título de um bloco. */
  level?: 1 | 2;
  /** Tamanho do texto (escala do Tailwind). Padrão: 4xl no nível 1, lg no nível 2. */
  size?: "base" | "lg" | "xl" | "2xl";
  className?: string;
  id?: string;
  children: ReactNode;
};

const STYLES = {
  1: "leading-[1.15] tracking-[-0.055em] font-[650]",
  2: "leading-[1.35] tracking-[-0.025em] font-[650]",
};

const SIZES = { base: "text-base", lg: "text-lg", xl: "text-xl", "2xl": "text-2xl" };

export function Heading({ level = 1, size, className = "", id, children }: HeadingProps) {
  const Tag = level === 1 ? "h1" : "h2";
  const sizeClass = size ? SIZES[size] : level === 1 ? "text-4xl max-sm:text-3xl" : "text-lg";

  return (
    <Tag id={id} className={`${STYLES[level]} ${sizeClass} ${className}`}>
      {children}
    </Tag>
  );
}
