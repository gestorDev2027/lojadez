// A vitrine com as categorias que têm produto (catalogo.categoriasDaVitrine) e os itens.
import * as catalogo from "../../servidor/catalogo";
import { fotoOtimizada } from "../../servidor/cdn";
import { rotaPublica } from "../../servidor/http";
import { vitrine } from "../../servidor/produtos";

export const GET = rotaPublica(async () => {
  const itens = await vitrine();
  return {
    categorias: await catalogo.categoriasDaVitrine(itens.map((i) => i.categoria)),
    itens: itens.map((i) => ({ ...i, foto: fotoOtimizada(i.foto, 640) })),
  };
});