import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";

type LogoProps = {
  /** Texto menor ao lado do nome, ex.: "Admin". */
  suffix?: string;
};

// Uma imagem para cada tema (desenho escuro no claro e claro no escuro). As duas vão no HTML e o
// CSS mostra a do tema atual (data-theme), então não pisca ao carregar nem ao trocar o tema.
const MARK = "size-9 shrink-0";

// As imagens do nome têm 1024×200 com margem transparente; as letras ocupam x 154–870, y 56–146.
// A caixa tem o tamanho só das letras e a imagem é posicionada para cortar a margem.
const WORDMARK = { width: 1024, height: 200, left: 154, top: 56, right: 870, bottom: 146 };
const WORDMARK_BOX: CSSProperties = { aspectRatio: `${WORDMARK.right - WORDMARK.left} / ${WORDMARK.bottom - WORDMARK.top}` };
const WORDMARK_IMAGE: CSSProperties = {
  position: "absolute",
  maxWidth: "none",
  width: `${(WORDMARK.width / (WORDMARK.right - WORDMARK.left)) * 100}%`,
  height: "auto",
  left: `${(-WORDMARK.left / (WORDMARK.right - WORDMARK.left)) * 100}%`,
  top: `${(-WORDMARK.top / (WORDMARK.bottom - WORDMARK.top)) * 100}%`,
};

export function Logo({ suffix }: LogoProps) {
  return (
    <Link href="/" className="flex items-center gap-2.5 whitespace-nowrap">
      <Image src="/logo-light.png" alt="" width={36} height={36} loading="eager" className={`${MARK} dark:hidden`} />
      <Image src="/logo-dark.png" alt="" width={36} height={36} loading="eager" className={`${MARK} hidden dark:block`} />
      <span className="relative block h-5 overflow-hidden" style={WORDMARK_BOX}>
        <Image
          src="/wordmark-light.png"
          alt="Guia Sim Racing"
          width={WORDMARK.width}
          height={WORDMARK.height}
          loading="eager"
          style={WORDMARK_IMAGE}
          className="dark:hidden"
        />
        <Image
          src="/wordmark-dark.png"
          alt="Guia Sim Racing"
          width={WORDMARK.width}
          height={WORDMARK.height}
          loading="eager"
          style={WORDMARK_IMAGE}
          className="hidden dark:block"
        />
      </span>
      {suffix && (
        <span className="hidden border-l border-line pl-2.5 text-xs font-medium text-muted md:inline">{suffix}</span>
      )}
    </Link>
  );
}
