"use client";

import { useState } from "react";
import { atualizar, novoId, useEstado } from "@/lib/store";
import { Carregando, Filtro, iniciais } from "@/components/ui";
import { primeiroNome } from "@/lib/format";
import type { Convidado, Lado, Rsvp } from "@/lib/types";

const PROX: Record<Rsvp, Rsvp> = { pendente: "sim", sim: "nao", nao: "pendente" };
const TXT = (r: Rsvp, n: number) => (r === "sim" ? (n > 1 ? "Vão" : "Vai") : r === "nao" ? (n > 1 ? "Não vão" : "Não vai") : "Sem resposta");

export default function Convidados() {
  const e = useEstado();
  const [filtro, setFiltro] = useState<"todos" | "1" | "2">("todos");
  const [form, setForm] = useState<Convidado | null>(null);
  if (!e) return <Carregando />;

  const n1 = e.casamento ? primeiroNome(e.casamento.nome1) : "Pessoa 1";
  const n2 = e.casamento ? primeiroNome(e.casamento.nome2) : "Pessoa 2";
  const soma = (r: Rsvp) => e.convidados.filter((g) => g.rsvp === r).reduce((s, g) => s + g.pessoas, 0);
  const sim = soma("sim"), pend = soma("pendente"), nao = soma("nao");
  const lista = e.convidados.filter((g) => filtro === "todos" || g.lado === filtro || g.lado === "ambos").sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  const ladoTxt = (l: Lado) => (l === "1" ? `lado de ${n1}` : l === "2" ? `lado de ${n2}` : "dos dois");

  const salvar = (g: Convidado) => {
    atualizar((s) => ({ ...s, convidados: s.convidados.some((x) => x.id === g.id) ? s.convidados.map((x) => (x.id === g.id ? g : x)) : [...s.convidados, g] }));
    setForm(null);
  };

  return (
    <main className="tela">
      <h1 className="titulo">Convidados</h1>
      {e.convidados.length > 0 && (
        <>
          <div className="barra" style={{ gap: 3, background: "transparent", marginTop: 18 }} role="img" aria-label={`${sim} vão, ${pend} sem resposta, ${nao} não vão`}>
            {sim > 0 && <span style={{ flex: `${sim} 1 0`, background: "var(--bordo)" }} />}
            {pend > 0 && <span style={{ flex: `${pend} 1 0`, background: "var(--fio)" }} />}
            {nao > 0 && <span style={{ flex: `${nao} 1 0`, background: "var(--cinza)" }} />}
          </div>
          <div className="legenda" style={{ fontSize: 14, color: "var(--tinta)" }}>
            <span><b style={{ color: "var(--bordo)" }}>{sim}</b> vão</span>
            <span><b>{pend}</b> sem resposta</span>
            <span style={{ color: "var(--cinza)" }}><b>{nao}</b> não vão</span>
          </div>
          <Filtro rotulo="Filtrar convidados" valor={filtro} aoMudar={setFiltro} opcoes={[{ v: "todos", l: "Todos" }, { v: "1", l: `De ${n1}` }, { v: "2", l: `De ${n2}` }]} />
        </>
      )}

      {form && <FormConvidado g={form} n1={n1} n2={n2} aoSalvar={salvar} aoCancelar={() => setForm(null)} aoRemover={() => { atualizar((s) => ({ ...s, convidados: s.convidados.filter((x) => x.id !== form.id) })); setForm(null); }} />}

      {e.convidados.length === 0 && !form ? (
        <div className="vazio">
          <span className="forte">A lista está vazia.</span>
          <span className="detalhe">Adicione por família ou casal. Cada linha pode ter várias pessoas.</span>
        </div>
      ) : (
        <ul className="lista" style={{ marginTop: 8 }}>
          {lista.map((g) => (
            <li key={g.id} className="linha linha-ic" style={{ gridTemplateColumns: "38px minmax(0,1fr) auto" }}>
              <span className="avatar" aria-hidden="true">{iniciais(g.nome)}</span>
              <button type="button" className="texto" style={{ background: "none", border: 0, padding: 0, textAlign: "left", cursor: "pointer" }} onClick={() => setForm(g)}>
                <span className="forte">{g.nome}</span>
                <span className="detalhe">{g.pessoas} {g.pessoas > 1 ? "pessoas" : "pessoa"}, {ladoTxt(g.lado)}{g.detalhe ? `, ${g.detalhe}` : ""}</span>
              </button>
              <button type="button" className={`status ${g.rsvp === "sim" ? "sim" : ""}`} aria-label={`${g.nome}: ${TXT(g.rsvp, g.pessoas)}. Tocar para mudar.`} onClick={() => atualizar((s) => ({ ...s, convidados: s.convidados.map((x) => (x.id === g.id ? { ...x, rsvp: PROX[x.rsvp] } : x)) }))}>
                {TXT(g.rsvp, g.pessoas)}
              </button>
            </li>
          ))}
        </ul>
      )}

      {!form && (
        <button className="btn btn-sec" type="button" style={{ alignSelf: "flex-start", marginTop: 18 }} onClick={() => setForm({ id: novoId("g"), nome: "", pessoas: 1, lado: filtro === "todos" ? "ambos" : filtro, detalhe: "", rsvp: "pendente" })}>
          Adicionar convidado
        </button>
      )}
    </main>
  );
}

function FormConvidado({ g, n1, n2, aoSalvar, aoCancelar, aoRemover }: { g: Convidado; n1: string; n2: string; aoSalvar: (g: Convidado) => void; aoCancelar: () => void; aoRemover: () => void }) {
  const [v, setV] = useState(g);
  const novo = !g.nome;
  return (
    <form className="form" onSubmit={(ev) => { ev.preventDefault(); if (v.nome.trim()) aoSalvar({ ...v, nome: v.nome.trim(), pessoas: Math.max(1, v.pessoas) }); }}>
      <label className="campo">Nome, família ou casal<input value={v.nome} onChange={(ev) => setV({ ...v, nome: ev.target.value })} autoFocus required /></label>
      <div className="dupla">
        <label className="campo">Pessoas<input type="number" min={1} value={v.pessoas} onChange={(ev) => setV({ ...v, pessoas: Number(ev.target.value) })} /></label>
        <label className="campo">Convidado de<select value={v.lado} onChange={(ev) => setV({ ...v, lado: ev.target.value as Lado })}><option value="1">{n1}</option><option value="2">{n2}</option><option value="ambos">Dos dois</option></select></label>
      </div>
      <label className="campo">Observação<input placeholder="Ex.: vegetariana, 1 criança" value={v.detalhe} onChange={(ev) => setV({ ...v, detalhe: ev.target.value })} /></label>
      <div className="acoes" style={{ marginTop: 0 }}>
        <button className="btn" type="submit">{novo ? "Adicionar" : "Salvar"}</button>
        <button className="btn btn-sec" type="button" onClick={aoCancelar}>Cancelar</button>
        {!novo && <button className="btn-link btn-perigo" type="button" onClick={aoRemover}>Remover da lista</button>}
      </div>
    </form>
  );
}
