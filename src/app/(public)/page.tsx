import { ButtonLink } from "@/components/atoms";
import { PageHeader } from "@/components/molecules";
import { env } from "@/lib/config/env";

export default function HomePage() {
  return (
    <section className="flex flex-col gap-5">
      <PageHeader
        title="Guia Sim Racing"
        description="Bases, volantes, pedais e câmbios, com a compatibilidade entre eles e o melhor preço no Brasil. Em construção."
      />
      {env.adminEnabled && (
        <ButtonLink href="/admin/catalogo/importar">Importar planilha do catálogo</ButtonLink>
      )}
    </section>
  );
}
