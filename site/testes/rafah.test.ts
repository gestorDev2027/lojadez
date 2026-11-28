// A loja como ela está desde 28/11/2026 (Rafah, pulseiras sensoriais): o kit de lâminas fica fora de venda (sem o ajuste
// kit_ativo), a vitrine e o checkout mostram o produto principal, e um pedido do kit é recusado no servidor.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as catalogo from "../src/servidor/catalogo";
import { esquecer } from "../src/servidor/config";
import * as pedidos from "../src/servidor/pedidos";
import { principal, salvar, vitrine } from "../src/servidor/produtos";
import { GET as rotaLoja } from "../src/pages/api/loja";
import { bancoNovo, chamar } from "./apoio";

const PULSEIRA = {
  nome: "Pulseira Sensorial", unidade: "pulseira", unidade_plural: "pulseiras", peso_g: 80, comprimento_cm: 16, largura_cm: 11, altura_cm: 4,
  categoria: "Pulseiras sensoriais", destaque: true,
  ofertas: [{ quantidade: 1, preco_centavos: 6990 }, { quantidade: 2, preco_centavos: 12990 }, { quantidade: 3, preco_centavos: 17990 }],
};

const COMPRADOR = {
  nome: "Maria da Silva", cpf: "529.982.247-25", email: "maria@exemplo.com", telefone: "(11) 98765-4321", cep: "01310-100", numero: "100",
};

describe("loja Rafah: o kit fora de venda", () => {
  beforeEach(async () => {
    vi.stubGlobal("fetch", async (entrada: unknown) => {
      if (String(entrada).startsWith("https://viacep.com.br/"))
        return Response.json({ logradouro: "Avenida Paulista", bairro: "Bela Vista", localidade: "São Paulo", uf: "SP" });
      throw new Error(`Chamada de rede inesperada no teste: ${String(entrada)}`);
    });
    await bancoNovo({ kitDesligado: true });
    esquecer();
  });
  afterEach(() => vi.unstubAllGlobals());

  it("sem o ajuste, o kit não está à venda: some da vitrine e o pedido dele é recusado", async () => {
    expect(await catalogo.kitAtivo()).toBe(false);
    await salvar(PULSEIRA, null, null);
    const itens = await vitrine();
    expect(itens.map((i) => i.id)).toEqual(["pulseira-sensorial"]);

    await expect(pedidos.cotarFrete(COMPRADOR.cep, "kit2", null, null)).rejects.toThrow("Este produto não está mais à venda.");
    const frete = await pedidos.cotarFrete(COMPRADOR.cep, "q2", "pulseira-sensorial", null);
    expect(frete.produto_centavos).toBe(12990);
  });

  it("/api/loja manda o checkout sem ?produto= para o produto principal (o primeiro em destaque)", async () => {
    expect(await principal()).toBeNull();
    expect((await chamar(rotaLoja)).dados).toMatchObject({ kit_ativo: false, principal: null });

    await salvar({ ...PULSEIRA, nome: "Mordedor Sensorial", destaque: false }, null, null);
    await salvar(PULSEIRA, null, null);
    expect((await principal())?.slug).toBe("pulseira-sensorial");
    expect((await chamar(rotaLoja)).dados).toMatchObject({ kit_ativo: false, principal: "pulseira-sensorial" });
  });

  it("o vendedor liga o kit de volta pelo painel", async () => {
    await catalogo.salvar({ kit_ativo: true });
    expect(await catalogo.kitAtivo()).toBe(true);
    expect((await catalogo.resumo()).kit_ativo).toBe(true);
    expect((await vitrine()).map((i) => i.id)).toContain("kit-laminas");
  });
});
