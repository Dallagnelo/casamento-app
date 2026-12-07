"use client";

import { useState } from "react";
import { Voltar } from "@/components/ui";
import { confirmarCodigo, criarCasamento, enviarCodigo, entrarComCodigo, sair, useSinc } from "@/lib/nuvem";
import { nuvemConfigurada } from "@/lib/supabase";

export default function Conta() {
  const s = useSinc();
  const [email, setEmail] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [token, setToken] = useState("");
  const [codigo, setCodigo] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);

  const rodar = async (fn: () => Promise<string | null>) => {
    setOcupado(true);
    setMsg(null);
    const erro = await fn();
    setOcupado(false);
    if (erro) setMsg(erro);
    return erro;
  };

  if (!nuvemConfigurada) {
    return (
      <main className="tela">
        <Voltar href="/mais">Mais</Voltar>
        <h1 className="titulo">Conta</h1>
        <p className="sub">A nuvem ainda não está ligada neste app. Os dados ficam só neste aparelho.</p>
      </main>
    );
  }

  return (
    <main className="tela">
      <Voltar href="/mais">Mais</Voltar>
      <h1 className="titulo" style={{ marginTop: 8 }}>Conta e convite</h1>

      {!s.usuario ? (
        <>
          <p className="sub">Entre com seu e-mail para salvar tudo na nuvem e editar junto com seu amor.</p>
          {!enviado ? (
            <form className="form" style={{ borderBottom: 0 }} onSubmit={async (ev) => { ev.preventDefault(); if (!(await rodar(() => enviarCodigo(email.trim())))) setEnviado(true); }}>
              <label className="campo">E-mail<input type="email" autoComplete="email" value={email} onChange={(ev) => setEmail(ev.target.value)} required /></label>
              <button className="btn" type="submit" disabled={ocupado} style={{ alignSelf: "flex-start" }}>Receber link de acesso</button>
            </form>
          ) : (
            <form className="form" style={{ borderBottom: 0 }} onSubmit={async (ev) => { ev.preventDefault(); await rodar(() => confirmarCodigo(email.trim(), token.trim())); }}>
              <p style={{ margin: 0 }}>Mandamos um e-mail para <b>{email}</b>. Abra o link nele, ou digite o código se o e-mail trouxer um.</p>
              <label className="campo">Código do e-mail<input inputMode="numeric" autoComplete="one-time-code" value={token} onChange={(ev) => setToken(ev.target.value)} /></label>
              <div className="acoes" style={{ marginTop: 0 }}>
                <button className="btn" type="submit" disabled={ocupado || !token.trim()}>Entrar</button>
                <button className="btn btn-sec" type="button" onClick={() => setEnviado(false)}>Trocar e-mail</button>
              </div>
            </form>
          )}
        </>
      ) : !s.casamentoId ? (
        <>
          <p className="sub">Você entrou como {s.usuario.email}.</p>
          {s.situacao === "carregando" ? (
            <p className="detalhe" style={{ marginTop: 18 }}>Procurando o casamento de vocês…</p>
          ) : (
            <>
              <h2 className="grupo" style={{ marginTop: 26 }}>Primeiro acesso do casal</h2>
              <p className="detalhe" style={{ fontSize: 14, marginTop: 6 }}>Leva para a nuvem o que já está neste aparelho e gera um código para seu amor entrar.</p>
              <button className="btn" type="button" disabled={ocupado} style={{ alignSelf: "flex-start", marginTop: 12 }} onClick={() => rodar(criarCasamento)}>Criar nosso casamento</button>

              <h2 className="grupo" style={{ marginTop: 30 }}>Recebi um código</h2>
              <form className="form" style={{ borderBottom: 0, paddingTop: 10 }} onSubmit={async (ev) => { ev.preventDefault(); await rodar(() => entrarComCodigo(codigo)); }}>
                <label className="campo">Código de convite<input value={codigo} onChange={(ev) => setCodigo(ev.target.value.toUpperCase())} autoCapitalize="characters" placeholder="Ex.: 4F9A21BC" /></label>
                <p className="detalhe" style={{ margin: 0 }}>Ao entrar, este aparelho passa a mostrar os dados do casamento compartilhado.</p>
                <button className="btn btn-sec" type="submit" disabled={ocupado || codigo.trim().length < 6} style={{ alignSelf: "flex-start" }}>Entrar no casamento</button>
              </form>
            </>
          )}
        </>
      ) : (
        <>
          <p className="sub">Você entrou como {s.usuario.email}. {s.situacao === "salvando" ? "Salvando…" : s.situacao === "erro" ? "" : "Tudo salvo na nuvem."}</p>
          <h2 className="grupo" style={{ marginTop: 26 }}>Código de convite</h2>
          <p className="destaque" style={{ marginTop: 8, letterSpacing: "0.08em" }}>{s.codigo}</p>
          <p className="detalhe" style={{ fontSize: 14, marginTop: 6 }}>Seu amor instala o app, entra com o próprio e-mail e digita esse código em Mais, Conta e convite.</p>
          <div className="acoes">
            <button
              className="btn btn-sec"
              type="button"
              onClick={async () => {
                const texto = `Entra no app do nosso casamento: ${window.location.origin}. Em Mais, Conta e convite, usa o código ${s.codigo}.`;
                if (navigator.share) await navigator.share({ text: texto }).catch(() => {});
                else { await navigator.clipboard.writeText(texto); setMsg("Convite copiado."); }
              }}
            >
              Enviar convite
            </button>
          </div>
          <button className="btn-link" type="button" style={{ marginTop: 24 }} onClick={() => sair()}>Sair desta conta</button>
        </>
      )}

      {(msg || s.erro) && <p role="status" style={{ marginTop: 16, color: msg === "Convite copiado." ? "var(--tinta)" : "var(--ferrugem)", fontWeight: 600 }}>{msg ?? s.erro}</p>}
    </main>
  );
}
