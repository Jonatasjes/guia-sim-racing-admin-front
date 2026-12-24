"use client";

import { useEffect, useState } from "react";

export type SectionNavItem = { id: string; label: string };

/** Abas de âncora que ficam presas no topo e destacam a seção que está na tela. */
export function SectionNav({ items }: { items: SectionNavItem[] }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const update = () => {
      let current = items[0]?.id;
      for (const item of items) {
        const section = document.getElementById(item.id);
        if (section && section.getBoundingClientRect().top < 90) current = item.id;
      }
      setActive(current);
    };

    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [items]);

  return (
    <nav aria-label="Seções da página" className="sticky top-0 z-[3] mt-[26px] flex gap-6 border-b border-line bg-background max-md:gap-[15px]">
      {items.map((item) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          aria-current={active === item.id ? "true" : undefined}
          onClick={() => setActive(item.id)}
          className={`relative py-[11px] text-[13px] font-medium ${
            active === item.id ? "text-foreground after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-foreground" : "text-muted hover:text-foreground"
          }`}
        >
          {item.label}
        </a>
      ))}
    </nav>
  );
}
