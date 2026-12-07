"use client";

import Link from "next/link";
import { useEstado } from "@/lib/store";
import { Carregando } from "@/components/ui";
import { FormCasamento } from "@/components/FormCasamento";
import { dataLonga, diasAte, nomeMes, parseData, quandoFalta, reais, hoje } from "@/lib/format";

const SEMANA = ["D", "S", "T", "Q", "Q", "S", "S"];

export default function Inicio() {
  const e = useEstado();
  if (!e) return <Carregando />;

  if (!e.casamento) {
    return (
      <main className="tela">
        <h1 className="titulo">Nosso casamento</h1>
        <p className="sub">Comecem contando o básico. Dá para mudar depois em Mais.</p>
        <FormCasamento inicial={null} rotulo="Começar" />
      </main>
    );
  }

  const c = e.casamento;
  const dia = parseData(c.data);
  const faltam = diasAte(c.data);
  const primeiro = new Date(dia.getFullYear(), dia.getMonth(), 1).getDay();
  const nDias = new Date(dia.getFullYear(), dia.getMonth() + 1, 0).getDate();
  const h = hoje();
  const mesmoMes = h.getFullYear() === dia.getFullYear() && h.getMonth() === dia.getMonth();

  const frase = faltam > 1 ? `Faltam ${faltam} dias.` : faltam === 1 ? "É amanhã." : faltam === 0 ? "É hoje." : `Casados há ${-faltam} dias.`;

  const mesesFaltando = Math.max(0, Math.ceil(faltam / 30));
  const tarefas = e.tarefas
    .filter((t) => !t.feita)
    .sort((a, b) => b.mesesAntes - a.mesesAntes)
    .slice(0, 3)
    .map((t) => ({ id: t.id, t: t.titulo, d: t.mesesAntes >= mesesFaltando ? "agora" : `${t.mesesAntes} meses antes`, href: "/tarefas" }));
  const pagamentos = e.pagamentos
    .filter((p) => !p.pago && diasAte(p.vencimento) <= 14)
    .sort((a, b) => a.vencimento.localeCompare(b.vencimento))
    .map((p) => ({ id: p.id, t: `Pagar ${p.descricao.toLowerCase()}, ${e.fornecedores.find((f) => f.id === p.fornecedorId)?.nome ?? "fornecedor"}`, d: quandoFalta(p.vencimento), href: `/mais/fornecedores/${p.fornecedorId}` }));
  const proximos = [...pagamentos, ...tarefas].slice(0, 4);

  const pessoas = e.convidados.reduce((s, g) => s + g.pessoas, 0);
  const confirmadas = e.convidados.filter((g) => g.rsvp === "sim").reduce((s, g) => s + g.pessoas, 0);
  const pago = e.pagamentos.filter((p) => p.pago).reduce((s, p) => s + p.valor, 0);

  return (
    <main className="tela">
      <h1 className="nomes">{c.nome1} &amp; {c.nome2}</h1>
      <p className="sub" style={{ textTransform: "none" }}>{dataLonga(dia).replace(/^./, (x) => x.toUpperCase())}</p>

      <div style={{ marginTop: 22, display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span className="grupo" style={{ textTransform: "capitalize" }}>{nomeMes(dia)}</span>
        <span className="detalhe">{dia.getFullYear()}</span>
      </div>
      <div className="cal" aria-label={`Calendário de ${nomeMes(dia)}, dia ${dia.getDate()} marcado`}>
        {SEMANA.map((s, i) => <span key={i} className="sem" aria-hidden="true">{s}</span>)}
        {Array.from({ length: primeiro }, (_, i) => <span key={`v${i}`} aria-hidden="true" />)}
        {Array.from({ length: nDias }, (_, i) => {
          const n = i + 1;
          if (n === dia.getDate()) return <span key={n} className="dia"><b>{n}</b></span>;
          const passado = mesmoMes && n < h.getDate();
          return <span key={n} className={passado ? "passado" : undefined} aria-hidden="true">{n}</span>;
        })}
      </div>

      <p className="destaque" style={{ marginTop: 18 }}>{frase}</p>

      <h2 className="secao">Próximos passos</h2>
      {proximos.length === 0 ? (
        <p className="detalhe">Nada pendente por agora.</p>
      ) : (
        <ul className="lista">
          {proximos.map((p) => (
            <li key={p.id} className="linha">
              <Link href={p.href} style={{ color: "inherit", textDecoration: "none" }}>{p.t}</Link>
              <span className="detalhe">{p.d}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="dupla" style={{ marginTop: 20 }}>
        <Link href="/convidados" style={{ textDecoration: "none", color: "inherit", display: "flex", flexDirection: "column" }}>
          <span className="numero">{pessoas ? `${confirmadas} de ${pessoas}` : "Nenhum"}</span>
          <span className="detalhe">{pessoas ? "convidados confirmados" : "convidado na lista ainda"}</span>
        </Link>
        <Link href="/orcamento" style={{ textDecoration: "none", color: "inherit", display: "flex", flexDirection: "column" }}>
          <span className="numero">{c.orcamentoTotal ? `${Math.round((pago / c.orcamentoTotal) * 100)}%` : reais(pago)}</span>
          <span className="detalhe">{c.orcamentoTotal ? "do orçamento pago" : "pagos até agora"}</span>
        </Link>
      </div>
    </main>
  );
}
