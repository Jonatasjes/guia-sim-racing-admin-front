import type { ComponentProps } from "react";

type IconButtonProps = ComponentProps<"button"> & {
  /** Texto para leitores de tela e tooltip; o botão só mostra o ícone. */
  label: string;
};

export function IconButton({ label, className = "", type = "button", ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={`grid size-7 place-items-center rounded-[5px] text-muted hover:bg-sub focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-muted disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-[18px] ${className}`}
      {...props}
    />
  );
}
