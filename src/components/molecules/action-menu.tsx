"use client";

import { MoreHorizontal } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { IconButton } from "@/components/atoms";

export type ActionMenuItem = {
  label: string;
  icon: ReactNode;
  danger?: boolean;
  onSelect: () => void;
};

/** Botão "…" que abre um menu de ações. Fecha com Esc ou clicando fora. */
export function ActionMenu({ label, items }: { label: string; items: ActionMenuItem[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const close = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !ref.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative inline-block">
      <IconButton label={label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <MoreHorizontal aria-hidden strokeWidth={1.75} />
      </IconButton>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-10 mt-1 w-[145px] rounded-lg border border-line bg-surface p-1 shadow-[0_5px_18px_#0002]">
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                item.onSelect();
              }}
              className={`flex w-full items-center gap-2 rounded-[5px] p-[7px] text-left text-[13px] hover:bg-sub [&_svg]:size-4 ${item.danger ? "text-error" : ""}`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
