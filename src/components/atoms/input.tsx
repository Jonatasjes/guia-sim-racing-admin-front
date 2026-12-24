import type { ComponentProps } from "react";

/** Campo de texto ou número compacto, usado em filtros. */
export function Input({ className = "", ...props }: ComponentProps<"input">) {
  return (
    <input
      className={`w-full min-w-0 rounded-md border border-line bg-background px-2 py-1.5 text-xs text-foreground placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-muted aria-invalid:border-error ${className}`}
      {...props}
    />
  );
}
