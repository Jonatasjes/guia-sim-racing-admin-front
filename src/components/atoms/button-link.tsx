import Link from "next/link";
import type { ComponentProps } from "react";

import { buttonClassName, type ButtonVariant } from "./button";

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: ButtonVariant };

/** Link com cara de botão. */
export function ButtonLink({ variant = "primary", className = "", ...props }: ButtonLinkProps) {
  return <Link className={`${buttonClassName(variant)} w-fit ${className}`} {...props} />;
}
