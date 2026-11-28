// Entrar no painel: e-mail e senha (servidor/acesso.ts, entrar). Pronto, a sessão vai num cookie que o JavaScript da
// página não lê. A resposta mantém o `etapa: "pronto"` para uma aba aberta com a tela antiga entrar também.
import { entrar } from "../../../servidor/acesso";
import { cookieDaSessao, corpo, json, limitar, rota, texto } from "../../../servidor/http";

export const POST = rota(async (ctx) => {
  limitar(ctx, "entrar", 10);
  const dados = await corpo(ctx.request);
  const r = await entrar(texto(dados.email), texto(dados.senha));
  return json({ etapa: "pronto", acesso: r.acesso }, 200, { "Set-Cookie": cookieDaSessao(ctx.request, r.token, r.expira_em) });
});
