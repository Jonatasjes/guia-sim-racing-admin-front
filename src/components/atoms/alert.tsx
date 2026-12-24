import { CircleAlert, CircleCheck } from "lucide-react";
import type { ReactNode } from "react";

type AlertProps = {
  tone: "success" | "error";
  /** Frase em destaque. */
  title: string;
  /** Linha menor abaixo do título. */
  description?: ReactNode;
};

const TONES = {
  success: { box: "border-success-line bg-success-bg text-success", Icon: CircleCheck },
  error: { box: "border-error-line bg-error-bg text-error", Icon: CircleAlert },
};

export function Alert({ tone, title, description }: AlertProps) {
  const { box, Icon } = TONES[tone];

  return (
    <div role={tone === "error" ? "alert" : "status"} className={`flex items-start gap-2.5 rounded-lg border px-[15px] py-[13px] ${box}`}>
      <Icon aria-hidden className="mt-0.5 size-[18px] shrink-0" strokeWidth={1.75} />
      <div>
        <strong className="block font-[650]">{title}</strong>
        {description && <div className="mt-0.5 text-[13px]">{description}</div>}
      </div>
    </div>
  );
}
