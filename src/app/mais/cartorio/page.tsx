"use client";

import { atualizar, useEstado } from "@/lib/store";
import { Carregando, Check, Voltar } from "@/components/ui";
import { addDias, diaMes, primeiroNome } from "@/lib/format";

export default function Cartorio() {
  const e = useEstado();
  if (!e) return <Carregando />;
  const c = e.casamento;
  const nomes = { "1": c ? primeiroNome(c.nome1) : "Pessoa 1", "2": c ? primeiroNome(c.nome2) : "Pessoa 2" };
  const definidas = e.testemunhas.filter((t) => t.trim()).length;

  return (
    <main className="tela">
      <Voltar href="/mais">Mais</Voltar>
      <h1 className="titulo" style={{ marginTop: 8 }}>Cartório</h1>
      {c ? (
        <p className="destaque" style={{ fontSize: 24, marginTop: 14, lineHeight: 1.25 }}>
          Dar entrada entre {diaMes(addDias(c.data, -90))} e {diaMes(addDias(c.data, -30))}.
        </p>
      ) : (
        <p className="sub">Cadastre a data do casamento para ver o prazo.</p>
      )}
      <p className="detalhe" style={{ fontSize: 14, marginTop: 8 }}>A habilitação vale por 90 dias e o processo leva algumas semanas. Confirmem a lista de documentos no cartório de vocês.</p>

      {(["1", "2"] as const).map((p) => (
        <section key={p}>
          <h2 className="grupo" style={{ marginTop: 22 }}>{nomes[p]}</h2>
          <ul className="lista" style={{ marginTop: 4 }}>
            {e.documentos.filter((d) => d.pessoa === p).map((d) => (
              <li key={d.id} className="linha linha-ic" style={{ gridTemplateColumns: "auto minmax(0,1fr)" }}>
                <Check marcado={d.ok} rotulo={`${d.titulo} de ${nomes[p]}`} aoMudar={() => atualizar((s) => ({ ...s, documentos: s.documentos.map((x) => (x.id === d.id ? { ...x, ok: !x.ok } : x)) }))} />
                <span className={d.ok ? "feita" : "forte"}>{d.titulo}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <div style={{ marginTop: 22, display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <h2 className="grupo">Testemunhas</h2>
        <span className="detalhe">{definidas} de 2 definidas</span>
      </div>
      <div className="form" style={{ borderBottom: 0, paddingTop: 10 }}>
        {e.testemunhas.map((t, i) => (
          <label key={i} className="campo">Testemunha {i + 1}
            <input defaultValue={t} placeholder="Nome completo" onBlur={(ev) => atualizar((s) => ({ ...s, testemunhas: s.testemunhas.map((x, j) => (j === i ? ev.target.value : x)) }))} />
          </label>
        ))}
      </div>
    </main>
  );
}
