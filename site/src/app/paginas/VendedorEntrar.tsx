import { useState, type FormEvent } from "react";
import { chamar } from "../api";

// Entrar no painel: e-mail e senha. E a tela do link de convite ou de troca de senha (/vendedor#convite=... ou
// #senha=...), onde a pessoa cria a senha.

export interface Eu {
  email: string;
  nome: string | null;
  papel: string;
  permissoes: string[];
  papeis: Record<string, { rotulo: string; permissoes: string[] }>;
  todas_permissoes: { id: string; rotulo: string }[];
}

export function Entrar({ aoEntrar }: { aoEntrar: () => void }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setErro("");
    setEnviando(true);
    try {
      await chamar("/api/vendedor/entrar", { corpo: { email, senha } });
      setSenha("");
      aoEntrar();
    } catch (falha) {
      setErro((falha as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="mx-auto max-w-sm px-4 py-12">
      <form className="grid gap-3 rounded-2xl border border-linha bg-cartao p-6" onSubmit={(e) => void enviar(e)}>
        <h1 className="text-xl font-bold">Área do vendedor</h1>
        <label className="grid gap-1.5 text-sm font-medium">
          E-mail
          <input className="campo" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Senha
          <input className="campo" type="password" autoComplete="current-password" required value={senha} onChange={(e) => setSenha(e.target.value)} />
        </label>
        {erro && (
          <p role="alert" className="text-sm text-alerta">
            {erro}
          </p>
        )}
        <button type="submit" disabled={enviando} className="btn-laranja px-5 py-3 text-sm">
          {enviando ? "Conferindo…" : "Entrar"}
        </button>
      </form>
    </section>
  );
}

export interface LinkDaUrl {
  tipo: "convite" | "senha";
  token_hash: string;
}

/** O link do convite ou da troca de senha. Lido, sai do endereço (não fica no histórico do navegador). */
export function lerLinkDaUrl(): LinkDaUrl | null {
  const m = /^#(convite|senha)=([A-Za-z0-9_-]{10,200})$/.exec(window.location.hash);
  if (!m) return null;
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
  return { tipo: m[1] as LinkDaUrl["tipo"], token_hash: m[2] };
}

export function CriarSenha({ link, aoTerminar }: { link: LinkDaUrl; aoTerminar: () => void }) {
  const [senha, setSenha] = useState("");
  const [repetir, setRepetir] = useState("");
  const [ver, setVer] = useState(false);
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [pronto, setPronto] = useState("");

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setErro("");
    if (senha.length < 10) return setErro("A senha precisa ter pelo menos 10 caracteres.");
    if (senha !== repetir) return setErro("As duas senhas estão diferentes.");
    setEnviando(true);
    try {
      const r = await chamar<{ email: string }>("/api/vendedor/link", { corpo: { ...link, senha } });
      setSenha("");
      setRepetir("");
      setPronto(r.email);
    } catch (falha) {
      setErro((falha as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  if (pronto)
    return (
      <section className="mx-auto max-w-sm px-4 py-12">
        <div className="grid gap-3 rounded-2xl border border-linha bg-cartao p-6">
          <h1 className="text-xl font-bold">Senha criada</h1>
          <p className="text-sm text-tinta-2">
            Agora entre com <strong className="text-tinta">{pronto}</strong> e a senha nova.
          </p>
          <button type="button" onClick={aoTerminar} className="btn-laranja px-5 py-3 text-sm">
            Entrar
          </button>
        </div>
      </section>
    );

  const tipo = ver ? "text" : "password";
  return (
    <section className="mx-auto max-w-sm px-4 py-12">
      <form className="grid gap-3 rounded-2xl border border-linha bg-cartao p-6" onSubmit={(e) => void enviar(e)}>
        <h1 className="text-xl font-bold">{link.tipo === "convite" ? "Bem-vindo ao painel" : "Senha nova"}</h1>
        <p className="text-sm text-tinta-2">
          {link.tipo === "convite" ? "Crie a sua senha para entrar no painel da loja." : "Crie a senha nova do seu acesso ao painel."} O link
          vale uma vez só.
        </p>
        <label className="grid gap-1.5 text-sm font-medium">
          Senha (pelo menos 10 caracteres)
          <input className="campo" type={tipo} autoComplete="new-password" required minLength={10} value={senha} onChange={(e) => setSenha(e.target.value)} />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Repita a senha
          <input className="campo" type={tipo} autoComplete="new-password" required value={repetir} onChange={(e) => setRepetir(e.target.value)} />
        </label>
        <label className="flex items-center gap-2 text-sm text-tinta-2">
          <input type="checkbox" checked={ver} onChange={(e) => setVer(e.target.checked)} />
          Mostrar a senha
        </label>
        {erro && (
          <p role="alert" className="text-sm text-alerta">
            {erro}
          </p>
        )}
        <button type="submit" disabled={enviando} className="btn-laranja px-5 py-3 text-sm">
          {enviando ? "Salvando…" : "Criar a senha"}
        </button>
        <button type="button" onClick={aoTerminar} className="text-sm text-suave hover:text-tinta">
          Já tenho senha: entrar
        </button>
      </form>
    </section>
  );
}
