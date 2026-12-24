import { SteeringWheel } from "lucide-react";
import Link from "next/link";

type LogoProps = {
  /** Texto menor ao lado do nome, ex.: "Admin". */
  suffix?: string;
};

export function Logo({ suffix }: LogoProps) {
  return (
    <Link href="/" className="flex items-center gap-2.5 whitespace-nowrap text-base font-[650] tracking-[-0.045em]">
      <span className="grid size-8 place-items-center rounded-lg bg-foreground text-surface">
        <SteeringWheel aria-hidden className="size-[22px]" strokeWidth={1.75} />
      </span>
      Guia Sim Racing
      {suffix && (
        <span className="hidden border-l border-line pl-2.5 text-xs font-medium tracking-normal text-muted md:inline">
          {suffix}
        </span>
      )}
    </Link>
  );
}
