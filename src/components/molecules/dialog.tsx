"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

type DialogProps = {
  open: boolean;
  title: string;
  children: ReactNode;
  /** Botões do rodapé, alinhados à direita. */
  actions: ReactNode;
  onClose: () => void;
  /** Texto menor logo abaixo do título. */
  subtitle?: string;
  size?: keyof typeof WIDTHS;
};

const WIDTHS = {
  sm: "w-[min(440px,calc(100%-40px))]",
  lg: "w-[min(590px,calc(100%-32px))]",
  xl: "w-[min(920px,calc(100%-32px))]",
};

/** Janela modal (elemento <dialog> nativo: Esc fecha e o foco fica preso dentro dela). */
export function Dialog({ open, title, subtitle, children, actions, onClose, size = "sm" }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => event.target === ref.current && onClose()}
      className={`m-auto max-h-[90vh] ${WIDTHS[size]} whitespace-normal rounded-xl border border-line bg-surface p-[23px] text-left text-foreground shadow-[0_15px_50px_#0003] backdrop:bg-black/45`}
    >
      <h2 id={titleId} className={`${subtitle ? "mb-1" : "mb-2.5"} text-xl font-[650] tracking-[-0.025em]`}>
        {title}
      </h2>
      {subtitle && <p className="mb-2.5 text-muted">{subtitle}</p>}
      <div className="leading-relaxed text-muted">{children}</div>
      <div className="mt-[22px] flex justify-end gap-2">{actions}</div>
    </dialog>
  );
}
