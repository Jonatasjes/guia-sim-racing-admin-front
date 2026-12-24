import { ExternalLink } from "lucide-react";
import Link from "next/link";
import type { ComponentProps } from "react";

type TextLinkProps = ComponentProps<typeof Link> & {
  /** Link para outro site: abre em nova aba e mostra o ícone de saída. */
  external?: boolean;
};

export function TextLink({ external = false, className = "", children, ...props }: TextLinkProps) {
  return (
    <Link
      className={`inline-flex items-center gap-1 text-foreground underline underline-offset-[3px] hover:opacity-80 ${className}`}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...props}
    >
      {children}
      {external && <ExternalLink aria-hidden className="size-3.5" strokeWidth={1.75} />}
    </Link>
  );
}
