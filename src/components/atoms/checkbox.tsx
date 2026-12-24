import type { ComponentProps } from "react";

type CheckboxProps = Omit<ComponentProps<"input">, "type"> & { label: string };

export function Checkbox({ label, className = "", ...props }: CheckboxProps) {
  return (
    <label className={`flex cursor-pointer items-center gap-2 text-[13px] text-muted hover:text-foreground ${className}`}>
      <input type="checkbox" className="m-0 size-[15px] accent-foreground" {...props} />
      {label}
    </label>
  );
}
