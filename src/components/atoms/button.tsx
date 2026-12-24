import type { ComponentProps } from "react";

export type ButtonVariant = "primary" | "secondary" | "danger" | "danger-outline";

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-[7px] border font-semibold transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-muted disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "min-h-[37px] border-foreground bg-foreground px-[15px] py-2 text-sm text-background",
  secondary: "min-h-[33px] border-line bg-surface px-3 py-1.5 text-sm font-medium text-foreground hover:bg-sub hover:opacity-100",
  danger: "min-h-[37px] border-[#b91c1c] bg-[#b91c1c] px-3.5 py-2 text-sm text-white",
  "danger-outline": "min-h-[37px] border-line bg-surface px-3 py-2 text-[13px] font-medium text-error hover:bg-error-bg hover:opacity-100",
};

/** Classes de um botão, compartilhadas com o ButtonLink. */
export const buttonClassName = (variant: ButtonVariant = "primary") => `${BASE} ${VARIANTS[variant]}`;

type ButtonProps = ComponentProps<"button"> & { variant?: ButtonVariant };

export function Button({ variant = "primary", className = "", type = "button", ...props }: ButtonProps) {
  return <button type={type} className={`${buttonClassName(variant)} ${className}`} {...props} />;
}
