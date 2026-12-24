import type { ReactNode } from "react";

const TONES = {
  default: "border-line bg-sub text-muted",
  success: "border-success-line bg-success-bg text-success",
  warn: "border-warn/30 bg-warn-bg text-warn",
};

/** Etiqueta de categoria (tipo, status...). */
export function Tag({ children, tone = "default" }: { children: ReactNode; tone?: keyof typeof TONES }) {
  return <span className={`inline-block whitespace-nowrap rounded-[5px] border px-1.5 py-0.5 text-xs ${TONES[tone]}`}>{children}</span>;
}
