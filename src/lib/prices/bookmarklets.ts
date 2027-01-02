import { CAPTURE_PATH } from "./capture";

/** Favorito que lê a página de produto de uma loja. Cada loja tem o seu, porque cada site monta a página de um jeito. */
export type StoreBookmarklet = {
  id: string;
  storeName: string;
  /** Nome sugerido para o favorito no navegador. */
  bookmarkName: string;
  /** Aviso sobre a loja, mostrado junto das instruções. */
  note?: string;
  /** Instruções que leem a página e criam `d`, um URLSearchParams com os campos do parseCapture. */
  read: string[];
};

const MERCADO_LIVRE = [
  "const q=s=>document.querySelector(s)",
  "const t=s=>q(s)?.textContent.trim()||''",
  "const v=e=>{const f=e?.querySelector('.andes-money-amount__fraction')?.textContent.trim();return f?f+','+(e.querySelector('.andes-money-amount__cents')?.textContent.trim()||'00'):''}",
  "const sub=q('.ui-pdp-price__subtitles')",
  "const n=(sub?.textContent||'').match(/(\\d+)\\s*x/i)",
  "const p=n?v([...sub.querySelectorAll('.andes-money-amount')].pop()):''",
  "const b=document.body.innerText",
  "const s=b.match(/vendido por\\s+([^\\n]+)/i)",
  "const d=new URLSearchParams({url:location.href,titulo:t('h1'),preco:q('meta[itemprop=price]')?.content||q('meta[property=\"product:price:amount\"]')?.content||v(q('.ui-pdp-price__second-line .andes-money-amount')),parcelas:p?n[1]:'',parcela:p,vendedor:t('.ui-pdp-seller__header__title')||(s?s[1].trim():'')||t('.ui-seller-data-header__title'),indisponivel:/an[uú]ncio (pausado|finalizado)/i.test(b)?'1':''})",
];

// Lojas em Shopify: as ofertas dos dados estruturados da página (JSON-LD) e a da variação `id`, para saber o estoque.
const SHOPIFY_OFFERS = [
  "let o=[]",
  "document.querySelectorAll('script[type=\"application/ld+json\"]').forEach(e=>{try{o=o.concat(JSON.parse(e.textContent).offers||[])}catch{}})",
];
const SHOPIFY_OFFER = "const f=o.find(x=>id&&String(x.url).endsWith('='+id))||(o.length===1?o[0]:null)";

// Loja em Shopify. O preço vem do que está na tela, e não dos dados da página, porque só ali está o valor no
// PIX e, nos cockpits montáveis, o das peças escolhidas. O estoque vem dos dados estruturados (JSON-LD).
const EXTREME_SIMRACING = [
  "if(!/(^|\\.)cockpitextremeracing\\.com\\.br$/.test(location.hostname))return alert('Este favorito é só da loja Extreme SimRacing.')",
  "const m=location.pathname.match(/\\/products\\/[^/]+/)",
  "if(!m)return alert('Abra a página de um produto da Extreme SimRacing e clique de novo.')",
  "const q=s=>document.querySelector(s)",
  "const id=new URLSearchParams(location.search).get('variant')",
  "const s=[...document.querySelectorAll('p.installment')].find(e=>/\\d+\\s*x\\s+de/i.test(e.textContent))",
  "const i=s?.textContent.match(/(\\d+)\\s*x\\s+de\\s+R\\$\\s*([\\d.,]+)/i)",
  "const b=(s||q('p.installment'))?.parentElement",
  "const c=b?.querySelector('.price')||q('h3.price')",
  ...SHOPIFY_OFFERS,
  SHOPIFY_OFFER,
  "const d=new URLSearchParams({url:location.origin+m[0]+(id?'?variant='+id:'')+location.hash,titulo:q('h1')?.textContent.trim()||'',preco:c?.textContent.trim()||'',parcelas:i?i[1]:'',parcela:i?i[2]:'',indisponivel:/OutOfStock|SoldOut/.test(f?.availability)?'1':'',apartir:/a partir de/i.test(b?.textContent)?'1':''})",
];

// Loja em Shopify. Com mais de uma cor e sem a variação no link, vale a que está marcada na página. Ao trocar a
// cor, a loja às vezes mostra "R$ NaN" no Pix até recarregar.
const CELLFY = [
  "if(!/(^|\\.)cellfy\\.com\\.br$/.test(location.hostname))return alert('Este favorito é só da loja Cellfy.')",
  "const m=location.pathname.match(/\\/products\\/[^/]+/)",
  "if(!m)return alert('Abra a página de um produto da Cellfy e clique de novo.')",
  "const q=s=>document.querySelector(s)",
  "let id=new URLSearchParams(location.search).get('variant')",
  "const i=q('.cellfy-pdp__prices')?.textContent.match(/(\\d{1,2})\\s*x\\s+de\\s+R\\$\\s*([\\d.,]+)/i)",
  "const c=q('.cellfy-pdp__price-pix-value')||q('.cellfy-pdp__price-to')",
  "if(c&&!/\\d/.test(c.textContent))return alert('A Cellfy não mostrou o preço no Pix. Recarregue a página (F5) e clique de novo.')",
  ...SHOPIFY_OFFERS,
  "if(!id&&o.length>1)id=q('.cellfy-pdp__form [name=id]')?.value",
  SHOPIFY_OFFER,
  "const d=new URLSearchParams({url:location.origin+m[0]+(id?'?variant='+id:'')+location.hash,titulo:q('h1')?.textContent.trim()||'',preco:c?.textContent.trim()||'',parcelas:i?i[1]:'',parcela:i?i[2]:'',indisponivel:/OutOfStock|SoldOut/.test(f?.availability)?'1':''})",
];

export const STORE_BOOKMARKLETS: StoreBookmarklet[] = [
  { id: "mercado-livre", storeName: "Mercado Livre", bookmarkName: "Salvar no Guia", read: MERCADO_LIVRE },
  {
    id: "extreme-simracing",
    storeName: "Extreme SimRacing",
    bookmarkName: "Salvar Extreme",
    note: "Nos cockpits, escolha na loja as peças que fazem parte do seu produto antes de clicar no favorito: o preço muda conforme a escolha.",
    read: EXTREME_SIMRACING,
  },
  { id: "cellfy", storeName: "Cellfy", bookmarkName: "Salvar Cellfy", read: CELLFY },
];

/**
 * Código do favorito. Lê a página do anúncio que a pessoa abriu e leva os dados para o admin, onde ela
 * confere e salva; não grava nada sozinho. Precisa caber numa linha, sem "%", "#" nem comentários "//",
 * que o navegador interpreta como parte do endereço.
 */
export function buildBookmarklet(store: StoreBookmarklet, adminOrigin: string) {
  const code = [...store.read, `const u='${adminOrigin}${CAPTURE_PATH}?'+d`, "window.open(u,'_blank')||(location.href=u)"].join(";");

  return `javascript:void(()=>{${code}})()`;
}
