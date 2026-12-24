import { useId, type ComponentProps } from "react";

type TextFieldProps = Omit<ComponentProps<"input">, "id"> & {
  label: string;
  /** Texto de ajuda embaixo do campo. */
  hint?: string;
  error?: string | null;
};

/** Classes dos campos de formulário dentro dos diálogos. */
export const fieldClassName =
  "h-10 w-full min-w-0 rounded-[7px] border border-strong bg-background px-[11px] text-sm text-foreground placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-muted aria-invalid:border-error";

/** Campo de texto de formulário, com rótulo, ajuda e erro. */
export function TextField({ label, hint, error, className = "", ...props }: TextFieldProps) {
  const id = useId();
  const note = error ?? hint;

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      <input
        id={id}
        autoComplete="off"
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? `${id}-note` : undefined}
        className={fieldClassName}
        {...props}
      />
      {note && (
        <p id={`${id}-note`} role={error ? "alert" : undefined} className={`mt-1 text-xs ${error ? "text-error" : "text-muted"}`}>
          {note}
        </p>
      )}
    </div>
  );
}
