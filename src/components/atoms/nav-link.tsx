import Link from "next/link";
import type { ComponentProps } from "react";

type NavLinkProps = ComponentProps<typeof Link> & {
  /** Página atual: fica destacada e com o traço embaixo. */
  active?: boolean;
};

/** Item do menu principal. */
export function NavLink({ active = false, className = "", ...props }: NavLinkProps) {
  return (
    <Link
      aria-current={active ? "page" : undefined}
      className={`relative flex items-center whitespace-nowrap font-medium ${
        active
          ? "text-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-foreground"
          : "text-muted hover:text-foreground"
      } ${className}`}
      {...props}
    />
  );
}
