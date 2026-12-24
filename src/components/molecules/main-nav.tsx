"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";

import { NavLink } from "@/components/atoms";

export type MainNavItem = {
  href: string;
  label: string;
  /** Só fica ativo na página exata (ex.: /admin não acende em /admin/produtos). */
  exact?: boolean;
};

type MainNavProps = { items: MainNavItem[] };

function NavList({ items, pathname }: MainNavProps & { pathname: string | null }) {
  return (
    <nav aria-label="Menu principal" className="flex h-full items-stretch gap-[26px] overflow-x-auto max-lg:gap-4 max-md:gap-3">
      {items.map((item) => (
        <NavLink
          key={item.href}
          href={item.href}
          active={pathname !== null && (pathname === item.href || (!item.exact && pathname.startsWith(`${item.href}/`)))}
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}

function ActiveNavList({ items }: MainNavProps) {
  return <NavList items={items} pathname={usePathname()} />;
}

/**
 * Menu do cabeçalho; destaca o item da página atual. Em rotas dinâmicas (ex.: /admin/produtos/[id])
 * o caminho só existe na requisição, então o menu sai sem destaque no HTML estático e o destaque
 * chega logo depois.
 */
export function MainNav({ items }: MainNavProps) {
  return (
    <Suspense fallback={<NavList items={items} pathname={null} />}>
      <ActiveNavList items={items} />
    </Suspense>
  );
}
