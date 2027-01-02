# Guia Sim Racing — Front

Front em Next.js (App Router) que consome a API .NET do repositório `GuiaSimRacing`.

## Rodando localmente

1. Suba a API com o perfil `https` (https://localhost:7235). O certificado de dev do .NET precisa estar confiável (`dotnet dev-certs https --trust`). Na primeira vez, o `npm run dev` exporta esse certificado para `.certs/` e roda o Node com `NODE_EXTRA_CA_CERTS` apontando pra ele (veja `scripts/with-dev-cert.mjs`).
2. Copie `.env.example` para `.env.local` e ajuste se precisar (`.env.local` já vem pronto para dev).
3. `npm install` e `npm run dev` → http://localhost:3000

As imagens dos produtos ficam no projeto do site (`guia-sim-racing-site/public/images`). Para elas aparecerem aqui, rode o site também (http://localhost:3001). Em produção, configure `NEXT_PUBLIC_SITE_URL` com o endereço do site antes do build.

| Script | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run lint` | ESLint |
| `npm run typecheck` | Gera os tipos de rota do Next e roda o `tsc` |
| `npm run api:types` | Regenera `src/lib/api/schema.d.ts` a partir do Swagger da API (a API precisa estar rodando) |

## Arquitetura

**Comunicação com a API: híbrido, sempre pelo servidor do Next.**

- Leituras: Server Components chamam a API direto, usando `"use cache"` + `cacheLife` quando o dado pode ser compartilhado entre usuários (o projeto usa Cache Components).
- Mutações: Server Actions (`actions/`).
- O browser nunca chama a API .NET: a URL fica em `API_URL` (sem `NEXT_PUBLIC_`) e o client é `server-only`. Sem CORS e sem token no JS do browser.
- São dois clients: `adminApi` (`lib/api/admin-client.ts`) manda o token de quem está logado e é o do admin; `api` (`lib/api/client.ts`) não manda nada e é o do site público, que só recebe o que um visitante pode ver.
- Route Handlers (`app/api/...`) entram só quando algo no client precisar de um endpoint HTTP (polling, bibliotecas de terceiros) ou em ações fora do React, como sair e baixar a planilha.

**Contrato tipado a partir do Swagger.** `schema.d.ts` é gerado pelo `openapi-typescript` e o client usa `openapi-fetch`, então rota, parâmetros e respostas são checados em tempo de compilação. Mudou um endpoint na API → `npm run api:types` → o TypeScript aponta o que quebrou no front.

**Componentes em Atomic Design.** A interface é montada em níveis, do menor para o maior. Cada nível só usa os níveis abaixo dele:

| Nível | O que é | Exemplos |
| --- | --- | --- |
| `atoms` | Peças básicas, sem regra de negócio | `Button`, `ButtonLink`, `FileInput`, `Heading`, `Text`, `Alert`, `Logo`, `NavLink` |
| `molecules` | Alguns átomos juntos, com uma função só | `FormField` (label + campo), `ErrorAlert`, `PageHeader`, `ImportSummaryTable` |
| `organisms` | Blocos completos de uma tela, podem chamar Server Actions | `SiteHeader`, `AdminHeader`, `ImportCatalogForm` |
| `templates` | Estrutura da página (cabeçalho + área de conteúdo), sem dados | `PublicTemplate`, `AdminTemplate` |
| pages (`app/`) | As rotas: escolhem o template e preenchem com organismos e dados | `app/(public)/page.tsx` |

O código que não é visual fica fora dos níveis:

```
src/
  app/                         # pages e layouts (rotas do App Router)
    (public)/                  # site público  → PublicTemplate
    (admin)/admin/             # área admin    → AdminTemplate
  components/
    atoms/  molecules/  organisms/  templates/   # cada nível com um index.ts
  actions/                     # Server Actions (mutações), ex.: import-catalog.ts
  lib/
    api/                       # client tipado, schema gerado, tratamento de erro
    config/                    # variáveis de ambiente (server-only)
  types/                       # tipos derivados do schema da API
```

Regras:

- Um nível só importa dos níveis abaixo (um átomo nunca importa uma molécula, uma molécula nunca importa um organismo).
- Importe pelo `index.ts` do nível: `import { Button } from "@/components/atoms"`.
- Átomos e moléculas não buscam dados nem chamam actions: recebem tudo por props. Quem fala com a API são as pages (leitura) e os organismos, pelas Server Actions (mutação).
- Tipos de dados da API vêm sempre de `lib/api/schema.d.ts`, nunca escritos à mão.

## Área administrativa

`/admin/catalogo/importar` envia a planilha do catálogo para `POST /api/v1/catalog/import`.

`/admin/precos` mostra o melhor preço e a média de cada produto; `/admin/precos/{id}` tem os anúncios, o lançamento de preço à mão e o histórico; `/admin/lojas` cadastra as lojas e os marketplaces (nestes, cada preço informa quem vende). As regras (melhor preço, média, desatualizado, suspeito) ficam na API.

### Setups prontos

`/admin/setups` lista os conjuntos prontos do site, com o total atual; `/admin/setups/novo` e `/admin/setups/{id}` criam e editam. Depois de salvar, a tela mostra o preço de cada produto e a conferência: peça que falta, compatibilidade não cadastrada, plataforma e preço. Os opcionais (outra opção de peça, algo para depois) têm lista própria, com uma observação, e ficam fora do total. Os avisos são calculados pela API e não bloqueiam a publicação. Os textos deles ficam em `lib/setups/issues.ts`.

### Favoritos para salvar preços

`/admin/precos/conferir` lista os anúncios sem preço, com erro ou há 5 dias ou mais sem conferir. O botão "Configurar favorito" copia o código do favorito da loja escolhida, que lê o anúncio aberto na loja (preço, parcelas e vendedor) e abre `/admin/precos/capturar` com os dados preenchidos. Se o anúncio já existe, a tela mostra o que mudou no preço à vista e no parcelamento; se não, cadastra. Nada é gravado sem confirmar.

- O botão "Abrir" da lista põe o id do anúncio depois do `#` do link, e o favorito o devolve: numa página de catálogo, vários vendedores dividem o mesmo endereço. Sem ele e sem outra certeza, a tela pergunta qual é o anúncio.
- Cada loja tem o seu favorito, em `STORE_BOOKMARKLETS` (`src/lib/prices/bookmarklets.ts`): Mercado Livre, Extreme SimRacing e Cellfy. Para uma loja nova, acrescente um item com a leitura da página dela.
- Na Extreme, os cockpits têm preço "a partir de", que muda com as peças escolhidas sem mudar o link. Se dois produtos usam o mesmo link, a tela pergunta qual é.
- O favorito guarda o endereço do admin em que foi copiado: ao publicar o admin, copie o código de novo.
- Se a loja mudar a página e algum campo vier vazio, ajuste a leitura da loja em `bookmarklets.ts` e copie o código de novo.

### Login

O painel (`/`) e tudo em `/admin` exigem login, com o usuário criado direto no banco (veja a seção Autenticação do README da API).

- `/admin/login` guarda o token da API num cookie `httpOnly`, que o JavaScript do navegador não lê. Com senha temporária, leva para `/admin/senha` e não deixa abrir mais nada até trocar.
- `src/proxy.ts` confere a sessão na API (`GET /api/v1/auth/session`) antes de cada página. Se a API estiver fora do ar, ninguém entra.
- Server Actions podem ser chamadas direto, então **toda action do admin começa com `getAccessError()`** (`lib/auth/session.ts`).
- O menu "…" do cabeçalho tem trocar senha e sair.
