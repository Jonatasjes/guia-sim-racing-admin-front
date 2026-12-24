import type { ReactNode } from "react";

type HeadingProps = {
  /** 1 para o título da página, 2 para o título de um bloco. */
  level?: 1 | 2;
  className?: string;
  id?: string;
  children: ReactNode;
};

const STYLES = {
  1: "text-[34px] leading-[1.15] tracking-[-0.055em] font-[650] max-sm:text-[29px]",
  2: "text-[17px] leading-[1.35] tracking-[-0.025em] font-[650]",
};

export function Heading({ level = 1, className = "", id, children }: HeadingProps) {
  const Tag = level === 1 ? "h1" : "h2";

  return (
    <Tag id={id} className={`${STYLES[level]} ${className}`}>
      {children}
    </Tag>
  );
}
