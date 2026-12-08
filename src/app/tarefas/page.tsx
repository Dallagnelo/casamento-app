"use client";

import { useState } from "react";
import { atualizar, novoId, useEstado } from "@/lib/store";
import { Carregando, Check } from "@/components/ui";
import { PERIODOS as MESES, mesesAte, primeiroNome, rotuloMeses, situacaoTarefa } from "@/lib/format";

export default function Tarefas() {
  const e = useEstado();
  const [novo, setNovo] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [quando, setQuando] = useState("6");
  const [quem, setQuem] = useState("Os dois");
  if (!e) return <Carregando />;

  const feitas = e.tarefas.filter((t) => t.feita).length;
  const atual = e.casamento ? mesesAte(e.casamento.data) : 12;
  const n1 = e.casamento ? primeiroNome(e.casamento.nome1) : "Pessoa 1";
  const n2 = e.casamento ? primeiroNome(e.casamento.nome2) : "Pessoa 2";

  const alternar = (id: string) => atualizar((s) => ({ ...s, tarefas: s.tarefas.map((t) => (t.id === id ? { ...t, feita: !t.feita } : t)) }));
  const remover = (id: string) => atualizar((s) => ({ ...s, tarefas: s.tarefas.filter((t) => t.id !== id) }));

  return (
    <main className="tela">
      <h1 className="titulo">Tarefas</h1>
      <p className="sub">{feitas} de {e.tarefas.length} tarefas feitas</p>

      <div className="linha-tempo">
        {MESES.map((m, i) => {
          const lista = e.tarefas.filter((t) => t.mesesAntes === m);
          const ok = lista.filter((t) => t.feita).length;
          const completo = lista.length > 0 && ok === lista.length;
          const sit = situacaoTarefa(m, atual);
          const atrasadas = sit === "atrasada" ? lista.length - ok : 0;
          const ponto = completo ? "ponto ok" : atrasadas ? "ponto atraso" : m === atual ? "ponto agora" : "ponto";
          const estado = !lista.length ? "Nenhuma tarefa" : completo ? "Tudo feito" : atrasadas ? `${atrasadas} ${atrasadas > 1 ? "atrasadas" : "atrasada"}` : sit === "depois" && ok === 0 ? `${lista.length} ${lista.length > 1 ? "tarefas" : "tarefa"}` : `${ok} de ${lista.length} feitas`;
          return (
            <section key={m} className={`mes${m === atual ? " mes-agora" : ""}`}>
              <div className="eixo" aria-hidden="true"><span className={ponto} />{i < MESES.length - 1 && <span className="reta" />}</div>
              <details className="corpo" open={!completo && m >= atual}>
                <summary>
                  <span className="mes-titulo">
                    <h2>{rotuloMeses(m)}</h2>
                    {m === atual && <span className="selo">agora</span>}
                  </span>
                  <span className={atrasadas ? "detalhe alerta" : "detalhe"}>{estado}</span>
                </summary>
                <ul className="lista">
                  {lista.map((t) => (
                    <li key={t.id} className="linha linha-ic">
                      <Check marcado={t.feita} rotulo={t.titulo} aoMudar={() => alternar(t.id)} />
                      <span className="texto">
                        <span className={t.feita ? "feita" : "forte"}>{t.titulo}</span>
                        {t.responsavel !== "Os dois" && <span className="detalhe">{t.responsavel}</span>}
                      </span>
                      {t.id.split("-").length > 2 ? (
                        <button type="button" className="status" onClick={() => remover(t.id)} aria-label={`Remover ${t.titulo}`}>Remover</button>
                      ) : <span />}
                    </li>
                  ))}
                </ul>
              </details>
            </section>
          );
        })}
      </div>

      {novo ? (
        <form
          className="form"
          onSubmit={(ev) => {
            ev.preventDefault();
            if (!titulo.trim()) return;
            atualizar((s) => ({ ...s, tarefas: [...s.tarefas, { id: novoId("t"), titulo: titulo.trim(), mesesAntes: Number(quando), responsavel: quem, feita: false }] }));
            setTitulo("");
            setNovo(false);
          }}
        >
          <label className="campo">Tarefa<input value={titulo} onChange={(ev) => setTitulo(ev.target.value)} autoFocus required /></label>
          <div className="dupla">
            <label className="campo">Quando<select value={quando} onChange={(ev) => setQuando(ev.target.value)}>{MESES.map((m) => <option key={m} value={m}>{rotuloMeses(m)}</option>)}</select></label>
            <label className="campo">Quem faz<select value={quem} onChange={(ev) => setQuem(ev.target.value)}><option>Os dois</option><option>{n1}</option><option>{n2}</option></select></label>
          </div>
          <div className="acoes" style={{ marginTop: 0 }}>
            <button className="btn" type="submit">Adicionar tarefa</button>
            <button className="btn btn-sec" type="button" onClick={() => setNovo(false)}>Cancelar</button>
          </div>
        </form>
      ) : (
        <button className="btn btn-sec" type="button" style={{ alignSelf: "flex-start", marginTop: 8 }} onClick={() => setNovo(true)}>Adicionar tarefa</button>
      )}
    </main>
  );
}
