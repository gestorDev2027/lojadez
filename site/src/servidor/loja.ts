// O resumo da loja (/api/loja), usado pelo checkout: a loja, o produto principal e o kit de lâminas (se ainda estiver à
// venda). A landing antiga do kit (window.LP_CONFIG e public/assets/js/main.js) saiu com a Rafah, em 28/11/2026.
import * as catalogo from "./catalogo";
import { cfg, descontoPix } from "./config";
import * as produtos from "./produtos";

export async function ofertasComDescricao() {
  const lista = await catalogo.ofertas();
  return Promise.all(lista.map(async (o) => ({ ...o, descricao: await catalogo.descricaoOferta(o) })));
}

/** GET /api/loja: o que o checkout precisa da loja, do produto principal e do kit. */
export async function resumoDaLoja() {
  const [c, p, kitAtivo, principal] = await Promise.all([cfg(), catalogo.produto(), catalogo.kitAtivo(), produtos.principal()]);
  return {
    nome: c.LOJA_NOME,
    whatsapp: c.LOJA_WHATSAPP,
    testes: c.LOGGI_AMBIENTE === "simulado" || c.INFINITEPAY_AMBIENTE === "simulado",
    // O checkout sem ?produto= vende o kit (se ainda estiver à venda) ou o produto principal.
    kit_ativo: kitAtivo,
    principal: principal?.slug ?? null,
    produto: { sku: p.sku, ean: p.ean, nome: p.nome, aparelhos: p.aparelhos, refis: p.refis, laminas_por_refil: p.laminas_por_refil },
    foto: await catalogo.urlFoto(),
    ofertas: await ofertasComDescricao(),
    oferta_padrao: await catalogo.ofertaPadrao(),
    desconto_pix: descontoPix(c),
    montar: await catalogo.montar(),
    frete_gratis_a_partir: await catalogo.freteGratisAPartir(),
  };
}
