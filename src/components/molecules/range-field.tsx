import { Input } from "@/components/atoms";

type RangeFieldProps = {
  label: string;
  /** Nome usado nos rótulos acessíveis, ex.: "Torque". */
  name: string;
  min: string;
  max: string;
  error?: string;
  onMinChange: (value: string) => void;
  onMaxChange: (value: string) => void;
};

/** Par de campos mínimo/máximo com a mensagem de erro embaixo. */
export function RangeField({ label, name, min, max, error, onMinChange, onMaxChange }: RangeFieldProps) {
  const errorId = `${name}-range-error`;

  return (
    <div className="mt-2.5 first:mt-0">
      <p className="text-xs text-muted">{label}</p>
      <div className="mt-2.5 grid grid-cols-2 gap-[7px]">
        {(["min", "max"] as const).map((side) => (
          <Input
            key={side}
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            placeholder={side === "min" ? "Mín." : "Máx."}
            aria-label={`${name} ${side === "min" ? "mínimo" : "máximo"}`}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            value={side === "min" ? min : max}
            onChange={(event) => (side === "min" ? onMinChange : onMaxChange)(event.target.value)}
          />
        ))}
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-2 text-xs text-error">
          {error}
        </p>
      )}
    </div>
  );
}
