import { Logo } from "@/components/atoms";
import { ThemeToggle } from "@/components/molecules";

export function SiteHeader() {
  return (
    <header className="h-16 border-b border-line bg-surface">
      <div className="mx-auto flex h-full max-w-[1240px] items-center px-6 max-sm:px-[15px]">
        <Logo />
        <ThemeToggle className="ml-auto" />
      </div>
    </header>
  );
}
