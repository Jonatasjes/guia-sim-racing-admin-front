import { Logo } from "@/components/atoms";
import { MainNav, ThemeToggle, type MainNavItem } from "@/components/molecules";

const ADMIN_NAV: MainNavItem[] = [
  { href: "/", label: "Painel", exact: true },
  { href: "/admin/produtos", label: "Produtos" },
  { href: "/admin/componentes", label: "Componentes" },
  { href: "/admin/compatibilidade", label: "Compatibilidade" },
  { href: "/admin/precos", label: "Preços" },
  { href: "/admin/vendedores", label: "Vendedores" },
  { href: "/admin/pendencias", label: "Pendências" },
  { href: "/admin/catalogo/planilha", label: "Planilha" },
];

export function AdminHeader() {
  return (
    <header className="h-16 border-b border-line bg-surface max-sm:h-auto">
      <div className="mx-auto flex h-full max-w-[1240px] items-center gap-12 px-6 max-md:gap-5 max-sm:flex-wrap max-sm:gap-2 max-sm:px-[15px] max-sm:pt-2.5">
        <Logo suffix="· Admin" />
        <div className="h-full max-sm:order-3 max-sm:h-[38px] max-sm:w-full">
          <MainNav items={ADMIN_NAV} />
        </div>
        <ThemeToggle className="ml-auto" />
      </div>
    </header>
  );
}
