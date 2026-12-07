"use client";

import { useState } from "react";
import { atualizar, novoId, useEstado } from "@/lib/store";
import { Carregando, Check } from "@/components/ui";
import { diasAte, primeiroNome, rotuloMeses } from "@/lib/format";

const MESES = [12, 9, 6, 3, 1, 0];

export default function Tarefas() {
  const e = useEstado();
  const [novo, setNovo] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [quando, setQuando] = useState("6");
  const [quem, setQuem] = useState("Os dois");
  if (!e) return <Carregando />;

  const feitas = e.tarefas.filter((t) => t.feita).length;
  const faltam = e.casamento ? Math.max(0, Math.ceil(diasAte(e.casamento.data) / 30)) : 12;
  const atual = MESES.find((m) => m <= faltam) ?? 0;
  const n1 = e.casamento ? primeiroNome(e.casamento.nome1) : "Pessoa 1";
  const n2 = e.casamento ? primeiroNome(e.casamento.nome2) : "Pessoa 2";

  const alternar = (id: string) => atualizar((s) => ({ ...s, tarefas: s.tarefas.map((t) => (t.id === id ? { ...t, feita: !t.feita } : t)) }));
  const remover = (id: string) => atualizar((s) => ({ ...s, tarefas: s.tarefas.filter((t) => t.id !== id) }));

  return (
    <main className="tela">
      <h1 className="titulo">Checklist</h1>
      <p className="sub">{feitas} de {e.tarefas.length} tarefas feitas</p>

      <div className="linha-tempo">
        {MESES.map((m, i) => {
          const lista = e.tarefas.filter((t) => t.mesesAntes === m);
          const ok = lista.filter((t) => t.feita).length;
          const completo = lista.length > 0 && ok === lista.length;
          const ponto = completo ? "ponto ok" : m === atual ? "ponto agora" : "ponto";
          return (
            <section key={m} className="mes">
              <div className="eixo" aria-hidden="true"><span className={ponto} />{i < MESES.length - 1 && <span className="reta" />}</div>
              <details className="corpo" open={!completo && m >= atual}>
                <summary>
                  <h2 className="grupo">{rotuloMeses(m)}</h2>
                  <span className="detalhe" style={{ fontSize: 14, marginTop: 4 }}>{completo ? `${ok} de ${lista.length} feitas` : lista.length ? `${ok} de ${lista.length} feitas` : "Nenhuma tarefa"}</span>
                </summary>
                <ul className="lista">
                  {lista.map((t) => (
                    <li key={t.id} className="linha linha-ic">
                      <Check marcado={t.feita} rotulo={t.titulo} aoMudar={() => alternar(t.id)} />
                      <span className="texto">
                        <span className={t.feita ? "feita" : "forte"}>{t.titulo}</span>
                        <span className="detalhe">{t.responsavel}</span>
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
        <button className="btn btn-sec" type="button" style={{ alignSelf: "flex-start" }} onClick={() => setNovo(true)}>Adicionar tarefa</button>
      )}
    </main>
  );
}
