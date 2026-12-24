import type { ReactNode } from "react";

type FormFieldProps = {
  label: string;
  /** O controle do campo (input, select...). Fica dentro do label, então não precisa de id. */
  children: ReactNode;
  className?: string;
};

export function FormField({ label, children, className = "" }: FormFieldProps) {
  return (
    <label className={`flex flex-col gap-2 text-sm font-medium ${className}`}>
      {label}
      {children}
    </label>
  );
}
