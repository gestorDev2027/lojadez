import { useEffect, useState } from "react";
import { chamar, guardarRefDaUrl, vitrineDoKit, type Loja } from "./api";
import { PaginaCheckout } from "./paginas/Checkout";
import { PaginaObrigado } from "./paginas/Obrigado";
import { CheckoutDoProduto } from "./paginas/Produto";
import { PaginaVendedor } from "./paginas/Vendedor";

// O app React cuida do checkout (/checkout, de um produto com ?produto= ou, sem ele, do produto principal), da volta do
// pagamento (/obrigado) e do vendedor (/vendedor). A página inicial (/), a vitrine (/produtos) e a página de cada produto
// (/p/<slug>) são páginas Astro.
export function App() {
  const [loja, setLoja] = useState<Loja | null>(null);
  const [erro, setErro] = useState("");
  const caminho = window.location.pathname.replace(/\/+$/, "") || "/";
  const daUrl = new URLSearchParams(window.location.search).get("produto");
  // Sem ?produto= (ou com o do kit), o kit enquanto estiver à venda; depois, o produto principal.
  const produtoDoCheckout =
    daUrl && daUrl !== "kit-laminas" ? daUrl : loja && !loja.kit_ativo ? loja.principal : null;

  useEffect(() => {
    if (caminho !== "/vendedor") guardarRefDaUrl(); // quem chegou pelo link de um afiliado
  }, [caminho]);

  useEffect(() => {
    chamar<Loja>("/api/loja")
      .then((l) => {
        setLoja(l);
        const titulo = { "/vendedor": "Pedidos", "/obrigado": "Seu pedido" }[caminho] ?? "Finalizar compra";
        document.title = `${titulo} · ${l.nome}`;
      })
      .catch((e: Error) => setErro(e.message));
  }, [caminho]);

  if (erro) return <p className="p-6 text-center text-suave">{erro}</p>;
  if (!loja) return <p className="p-6 text-center text-suave">Carregando…</p>;

  return (
    <div className="grao flex min-h-dvh flex-col">
      <Cabecalho loja={loja} />
      <main className="flex-1">
        {caminho === "/obrigado" ? (
          <PaginaObrigado loja={loja} />
        ) : caminho === "/vendedor" ? (
          <PaginaVendedor />
        ) : produtoDoCheckout ? (
          <CheckoutDoProduto loja={loja} slug={produtoDoCheckout} />
        ) : loja.kit_ativo ? (
          <PaginaCheckout loja={loja} vitrine={vitrineDoKit(loja)} />
        ) : (
          <section className="mx-auto max-w-xl px-4 py-16 text-center">
            <p className="text-lg">Nenhum produto à venda agora.</p>
          </section>
        )}
      </main>
      <footer className="border-t border-linha">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-6 text-sm text-suave">
          <span>
            © {new Date().getFullYear()} {loja.nome}
          </span>
          <span>Seus dados são usados só para entregar o pedido e falar com você sobre ele.</span>
        </div>
      </footer>
    </div>
  );
}

// O símbolo da Rafah: o coração de quebra-cabeça (public/assets/img/rafah-coracao.svg, o mesmo de
// components/Simbolo.astro e do favicon).
export function Simbolo({ className = "h-6" }: { className?: string }) {
  return <img src="/assets/img/rafah-coracao.svg" alt="" width={24} height={22} className={`w-auto ${className}`} />;
}

// O nome em letra cursiva azul-marinho e o coração logo depois, como no logo da marca.
export function Marca({ nome }: { nome: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="font-marca text-[1.75rem] leading-none text-tinta">{nome}</span>
      <Simbolo className="h-8 -translate-y-0.5" />
    </span>
  );
}

function Cabecalho({ loja }: { loja: Loja }) {
  return (
    <header className="sticky top-0 z-20 border-b border-linha bg-fundo/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <a href="/" aria-label={`Voltar para a página da ${loja.nome}`}>
          <Marca nome={loja.nome} />
        </a>
        <div className="flex items-center gap-3">
          {loja.testes && (
            <span className="rounded-full border border-alerta/40 bg-alerta/10 px-3 py-1 font-mono text-xs font-bold text-alerta">
              AMBIENTE DE TESTES
            </span>
          )}
          <span className="hidden items-center gap-1.5 font-mono text-xs text-suave sm:flex">
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <rect x="5" y="11" width="14" height="10" rx="2" />
              <path d="M8 11V8a4 4 0 0 1 8 0v3" />
            </svg>
            COMPRA SEGURA
          </span>
        </div>
      </div>
    </header>
  );
}
