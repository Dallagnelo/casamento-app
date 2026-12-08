"use client";

import Link from "next/link";
import { atualizar, useEstado } from "@/lib/store";
import { Carregando, Check, Seta } from "@/components/ui";
import { FormCasamento } from "@/components/FormCasamento";
import { dataLonga, diasAte, nomeMes, parseData, quandoFalta, reais, hoje, mesesAte, situacaoTarefa } from "@/lib/format";

const SEMANA = ["D", "S", "T", "Q", "Q", "S", "S"];

export default function Inicio() {
  const e = useEstado();
  if (!e) return <Carregando />;

  if (!e.casamento) {
    return (
      <main className="tela">
        <h1 className="titulo">Nosso casamento</h1>
        <p className="sub">Três respostas e o app monta o checklist de vocês. Dá para mudar tudo depois.</p>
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
  const meses = mesesAte(c.data);

  const pendentes = e.tarefas
    .filter((t) => !t.feita && t.mesesAntes >= meses)
    .sort((a, b) => b.mesesAntes - a.mesesAntes);
  const atrasadas = pendentes.filter((t) => situacaoTarefa(t.mesesAntes, meses) === "atrasada").length;
  const pagamentos = e.pagamentos
    .filter((p) => !p.pago && diasAte(p.vencimento) <= 14)
    .sort((a, b) => a.vencimento.localeCompare(b.vencimento));

  const pessoas = e.convidados.reduce((s, g) => s + g.pessoas, 0);
  const confirmadas = e.convidados.filter((g) => g.rsvp === "sim").reduce((s, g) => s + g.pessoas, 0);
  const pago = e.pagamentos.filter((p) => p.pago).reduce((s, p) => s + p.valor, 0);
  const feitas = e.tarefas.filter((t) => t.feita).length;

  const contagem =
    faltam > 1 ? <><b>{faltam}</b> dias</> : faltam === 1 ? <>É amanhã</> : faltam === 0 ? <>É hoje</> : <>Casados há <b>{-faltam}</b> dias</>;

  return (
    <main className="tela">
      <p className="sobre">{c.nome1} &amp; {c.nome2}</p>
      <h1 className="contagem">{contagem}</h1>
      <p className="sub">{faltam > 1 ? "para o casamento, " : ""}{dataLonga(dia)}</p>

      <section className="bloco">
        <div className="cabeca">
          <h2 className="secao">Para fazer agora</h2>
          {atrasadas > 0 && <span className="aviso">{atrasadas} {atrasadas > 1 ? "atrasadas" : "atrasada"}</span>}
        </div>
        {pagamentos.length === 0 && pendentes.length === 0 ? (
          <p className="vazio-curto">Tudo em dia. A próxima leva de tarefas aparece aqui quando chegar a hora.</p>
        ) : (
          <ul className="lista">
            {pagamentos.map((p) => {
              const q = quandoFalta(p.vencimento);
              return (
                <li key={p.id}>
                  <Link href={`/mais/fornecedores/${p.fornecedorId}`} className="linha linha-ic">
                    <span className="marca-pag" aria-hidden="true">R$</span>
                    <span className="texto">
                      <span className="forte">Pagar {p.descricao.toLowerCase()} de {e.fornecedores.find((f) => f.id === p.fornecedorId)?.nome ?? "fornecedor"}</span>
                      <span className={q.startsWith("venceu") ? "detalhe alerta" : "detalhe"}>{reais(p.valor)}, {q}</span>
                    </span>
                    <Seta />
                  </Link>
                </li>
              );
            })}
            {pendentes.slice(0, Math.max(0, 4 - pagamentos.length)).map((t) => {
              const s = situacaoTarefa(t.mesesAntes, meses);
              return (
                <li key={t.id} className="linha linha-ic" style={{ gridTemplateColumns: "auto minmax(0,1fr)" }}>
                  <Check marcado={false} rotulo={`Marcar como feita: ${t.titulo}`} aoMudar={() => atualizar((st) => ({ ...st, tarefas: st.tarefas.map((x) => (x.id === t.id ? { ...x, feita: true } : x)) }))} />
                  <span className="texto">
                    <span className="forte">{t.titulo}</span>
                    <span className={s === "atrasada" ? "detalhe alerta" : "detalhe"}>{s === "atrasada" ? "Atrasada" : "Para este período"}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
        <Link href="/tarefas" className="mais-link">Ver todas as tarefas <Seta /></Link>
      </section>

      <section className="bloco">
        <h2 className="secao">Resumo</h2>
        <ul className="resumo">
          <li><Link href="/tarefas"><span className="numero">{feitas}<small> de {e.tarefas.length}</small></span><span className="detalhe">tarefas feitas</span></Link></li>
          <li><Link href="/convidados"><span className="numero">{pessoas ? <>{confirmadas}<small> de {pessoas}</small></> : "0"}</span><span className="detalhe">{pessoas ? "convidados confirmados" : "convidados na lista"}</span></Link></li>
          <li><Link href="/orcamento"><span className="numero">{reais(pago)}</span><span className="detalhe">{c.orcamentoTotal ? `pagos de ${reais(c.orcamentoTotal)}` : "pagos até agora"}</span></Link></li>
        </ul>
      </section>

      <section className="bloco">
        <div className="cabeca">
          <h2 className="secao" style={{ textTransform: "none" }}>{nomeMes(dia).replace(/^./, (x) => x.toUpperCase())} de {dia.getFullYear()}</h2>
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
      </section>
    </main>
  );
}
