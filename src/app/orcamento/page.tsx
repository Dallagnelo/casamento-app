"use client";

import Link from "next/link";
import { useState } from "react";
import { atualizar, useEstado } from "@/lib/store";
import { Carregando, Check, numero } from "@/components/ui";
import { parseData, quandoFalta, reais, mesCurto } from "@/lib/format";

export default function Orcamento() {
  const e = useEstado();
  const [editando, setEditando] = useState<string | null>(null);
  const [valor, setValor] = useState("");
  if (!e) return <Carregando />;

  const total = e.casamento?.orcamentoTotal ?? 0;
  const pagos = e.pagamentos.filter((p) => p.pago);
  const pago = pagos.reduce((s, p) => s + p.valor, 0);
  const contratado = e.fornecedores.filter((f) => f.status === "contratado").reduce((s, f) => s + f.valor, 0);
  const falta = Math.max(0, contratado - pago);
  const base = Math.max(total, pago + falta, 1);

  const porCategoria = (catId: string) => {
    const ids = new Set(e.fornecedores.filter((f) => f.categoriaId === catId).map((f) => f.id));
    return pagos.filter((p) => ids.has(p.fornecedorId)).reduce((s, p) => s + p.valor, 0);
  };
  const vencimentos = e.pagamentos.filter((p) => !p.pago).sort((a, b) => a.vencimento.localeCompare(b.vencimento)).slice(0, 5);
  const nomeForn = (id: string) => e.fornecedores.find((f) => f.id === id);

  return (
    <main className="tela">
      <h1 className="titulo">Orçamento</h1>
      <p className="destaque" style={{ fontSize: 26, marginTop: 14 }}>
        {total ? `Já pagaram ${reais(pago)} de ${reais(total)}.` : `Já pagaram ${reais(pago)}.`}
      </p>
      {!total && <Link href="/mais/casal" className="detalhe" style={{ marginTop: 6 }}>Definir o orçamento total</Link>}
      <div className="barra" role="img" aria-label={`Pago ${reais(pago)}, contratado e a pagar ${reais(falta)}`}>
        <span style={{ width: `${(pago / base) * 100}%`, background: "var(--bordo)" }} />
        <span style={{ width: `${(falta / base) * 100}%`, background: "var(--anil)" }} />
      </div>
      <div className="legenda">
        <span><i style={{ background: "var(--bordo)" }} />Pago</span>
        <span><i style={{ background: "var(--anil)" }} />Contratado, falta pagar {reais(falta)}</span>
      </div>

      <h2 className="secao">Por categoria</h2>
      <ul className="lista">
        {e.categorias.map((c) => {
          const p = porCategoria(c.id);
          const pct = c.previsto ? Math.min(100, (p / c.previsto) * 100) : 0;
          return (
            <li key={c.id} style={{ padding: "12px 0", borderBottom: "1px solid var(--fio)", display: "flex", flexDirection: "column", gap: 7 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                <span style={{ fontWeight: 600 }}>{c.nome}</span>
                {editando === c.id ? null : (
                  <button type="button" className="status" style={{ padding: 0, minHeight: 24 }} onClick={() => { setEditando(c.id); setValor(c.previsto ? String(c.previsto) : ""); }}>
                    {c.previsto ? `${reais(p)} de ${reais(c.previsto)}` : p ? `${reais(p)}, definir previsto` : "Definir previsto"}
                  </button>
                )}
              </div>
              {editando === c.id ? (
                <form
                  style={{ display: "flex", gap: 8 }}
                  onSubmit={(ev) => {
                    ev.preventDefault();
                    atualizar((s) => ({ ...s, categorias: s.categorias.map((x) => (x.id === c.id ? { ...x, previsto: numero(valor) } : x)) }));
                    setEditando(null);
                  }}
                >
                  <label className="campo" style={{ flex: 1 }}><span className="sr">Valor previsto para {c.nome}</span><input inputMode="numeric" placeholder="R$ 0" value={valor} onChange={(ev) => setValor(ev.target.value)} autoFocus /></label>
                  <button className="btn" type="submit">Salvar</button>
                </form>
              ) : (
                <div className="trilho"><span style={{ width: `${pct}%` }} /></div>
              )}
            </li>
          );
        })}
      </ul>

      <h2 className="secao">Próximos vencimentos</h2>
      {vencimentos.length === 0 ? (
        <p className="detalhe">Nenhum pagamento a vencer. As parcelas entram pelos fornecedores, em Mais.</p>
      ) : (
        <ul className="lista">
          {vencimentos.map((p) => {
            const d = parseData(p.vencimento);
            const atrasado = quandoFalta(p.vencimento).startsWith("venceu");
            return (
              <li key={p.id} className="linha linha-ic" style={{ gridTemplateColumns: "48px minmax(0,1fr) auto" }}>
                <span style={{ display: "flex", flexDirection: "column", alignItems: "center", lineHeight: 1 }}>
                  <span className="grupo" style={{ fontSize: 24, color: atrasado ? "var(--ferrugem)" : "var(--bordo)" }}>{d.getDate()}</span>
                  <span className="detalhe" style={{ marginTop: 3 }}>{mesCurto(d)}</span>
                </span>
                <Link href={`/mais/fornecedores/${p.fornecedorId}`} className="texto" style={{ color: "inherit", textDecoration: "none" }}>
                  <span className="forte">{nomeForn(p.fornecedorId)?.nome || "Fornecedor"}, {p.descricao.toLowerCase()}</span>
                  <span className="detalhe" style={atrasado ? { color: "var(--ferrugem)" } : undefined}>{reais(p.valor)}, {quandoFalta(p.vencimento)}</span>
                </Link>
                <Check marcado={false} rotulo={`Marcar ${p.descricao} como paga`} aoMudar={() => atualizar((s) => ({ ...s, pagamentos: s.pagamentos.map((x) => (x.id === p.id ? { ...x, pago: true } : x)) }))} />
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
