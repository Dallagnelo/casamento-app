"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { atualizar, novoId, useEstado } from "@/lib/store";
import { Carregando, Check, Filtro, Voltar, numero } from "@/components/ui";
import { STATUS_TXT, parseData, diaMes, quandoFalta, reais } from "@/lib/format";
import type { Fornecedor, StatusFornecedor } from "@/lib/types";

export default function DetalheFornecedor() {
  const { id } = useParams<{ id: string }>();
  const e = useEstado();
  const router = useRouter();
  const [novaParcela, setNovaParcela] = useState(false);
  const [desc, setDesc] = useState("");
  const [valor, setValor] = useState("");
  const [venc, setVenc] = useState("");
  if (!e) return <Carregando />;

  const f = e.fornecedores.find((x) => x.id === id);
  if (!f) {
    return (
      <main className="tela">
        <Voltar href="/mais/fornecedores">Fornecedores</Voltar>
        <p className="sub">Esse fornecedor não está mais na lista.</p>
      </main>
    );
  }
  const muda = (patch: Partial<Fornecedor>) => atualizar((s) => ({ ...s, fornecedores: s.fornecedores.map((x) => (x.id === f.id ? { ...x, ...patch } : x)) }));
  const categoria = e.categorias.find((c) => c.id === f.categoriaId)?.nome ?? "Fornecedor";
  const parcelas = e.pagamentos.filter((p) => p.fornecedorId === f.id).sort((a, b) => a.vencimento.localeCompare(b.vencimento));
  const pagas = parcelas.filter((p) => p.pago).length;
  const fone = f.telefone.replace(/\D/g, "");
  const foneBr = fone.length >= 10 && !fone.startsWith("55") ? `55${fone}` : fone;

  return (
    <main className="tela">
      <Voltar href="/mais/fornecedores">Fornecedores</Voltar>
      <h1 className="titulo" style={{ marginTop: 8 }}>{categoria}</h1>
      <p className="sub">{f.nome}, {STATUS_TXT[f.status].toLowerCase()}</p>

      {fone && (
        <div className="acoes">
          <a className="btn" style={{ flex: 1 }} href={`https://wa.me/${foneBr}`} target="_blank" rel="noreferrer">Chamar no WhatsApp</a>
          <a className="btn btn-sec" href={`tel:+${foneBr}`}>Ligar</a>
        </div>
      )}

      <Filtro<StatusFornecedor> rotulo="Situação do fornecedor" valor={f.status} aoMudar={(v) => muda({ status: v })} opcoes={[{ v: "falta", l: "Falta" }, { v: "orcando", l: "Orçando" }, { v: "contratado", l: "Contratado" }]} />

      <div className="form" style={{ borderBottom: 0 }}>
        <label className="campo">Nome<input value={f.nome} onChange={(ev) => muda({ nome: ev.target.value })} /></label>
        <div className="dupla">
          <label className="campo">Telefone<input type="tel" inputMode="tel" placeholder="(11) 90000-0000" value={f.telefone} onChange={(ev) => muda({ telefone: ev.target.value })} /></label>
          <label className="campo">Valor fechado<input inputMode="numeric" placeholder="R$ 0" defaultValue={f.valor || ""} onBlur={(ev) => muda({ valor: numero(ev.target.value) })} /></label>
        </div>
        <label className="campo">Categoria<select value={f.categoriaId} onChange={(ev) => muda({ categoriaId: ev.target.value })}>{e.categorias.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</select></label>
      </div>

      <div style={{ marginTop: 18, display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <h2 className="secao" style={{ margin: 0 }}>Pagamentos</h2>
        {parcelas.length > 0 && <span className="detalhe">{pagas} de {parcelas.length} {parcelas.length > 1 ? "pagas" : "paga"}</span>}
      </div>
      <ul className="lista">
        {parcelas.map((p) => (
          <li key={p.id} className="linha linha-ic">
            <Check marcado={p.pago} rotulo={`${p.descricao} paga`} aoMudar={() => atualizar((s) => ({ ...s, pagamentos: s.pagamentos.map((x) => (x.id === p.id ? { ...x, pago: !x.pago } : x)) }))} />
            <span className="texto">
              <span className={p.pago ? "feita" : "forte"}>{p.descricao}, {reais(p.valor)}</span>
              <span className="detalhe">{p.pago ? `Paga, vencia em ${diaMes(parseData(p.vencimento))}` : `Vence em ${diaMes(parseData(p.vencimento))}`}</span>
            </span>
            {!p.pago ? (
              <span className={`status ${quandoFalta(p.vencimento).startsWith("venceu") ? "alerta" : ""}`} style={{ padding: 0, minHeight: 0 }}>{quandoFalta(p.vencimento)}</span>
            ) : (
              <button type="button" className="status" onClick={() => atualizar((s) => ({ ...s, pagamentos: s.pagamentos.filter((x) => x.id !== p.id) }))} aria-label={`Remover ${p.descricao}`}>Remover</button>
            )}
          </li>
        ))}
      </ul>
      {novaParcela ? (
        <form
          className="form"
          onSubmit={(ev) => {
            ev.preventDefault();
            if (!desc.trim() || !venc) return;
            atualizar((s) => ({ ...s, pagamentos: [...s.pagamentos, { id: novoId("p"), fornecedorId: f.id, descricao: desc.trim(), valor: numero(valor), vencimento: venc, pago: false }] }));
            setDesc(""); setValor(""); setVenc(""); setNovaParcela(false);
          }}
        >
          <label className="campo">Descrição<input placeholder={`Ex.: Parcela ${parcelas.length + 1}`} value={desc} onChange={(ev) => setDesc(ev.target.value)} autoFocus required /></label>
          <div className="dupla">
            <label className="campo">Valor<input inputMode="numeric" placeholder="R$ 0" value={valor} onChange={(ev) => setValor(ev.target.value)} /></label>
            <label className="campo">Vencimento<input type="date" value={venc} onChange={(ev) => setVenc(ev.target.value)} required /></label>
          </div>
          <div className="acoes" style={{ marginTop: 0 }}>
            <button className="btn" type="submit">Adicionar pagamento</button>
            <button className="btn btn-sec" type="button" onClick={() => setNovaParcela(false)}>Cancelar</button>
          </div>
        </form>
      ) : (
        <button className="btn-link" type="button" onClick={() => setNovaParcela(true)}>Adicionar pagamento</button>
      )}

      <label className="campo" style={{ marginTop: 18 }}>Anotações<textarea rows={3} placeholder="Ex.: degustação marcada para 15 de fevereiro, às 19h" defaultValue={f.notas} onBlur={(ev) => muda({ notas: ev.target.value })} /></label>

      <button
        type="button"
        className="btn-link btn-perigo"
        style={{ marginTop: 24 }}
        onClick={() => {
          if (!window.confirm(`Remover ${f.nome} e os pagamentos dele?`)) return;
          atualizar((s) => ({ ...s, fornecedores: s.fornecedores.filter((x) => x.id !== f.id), pagamentos: s.pagamentos.filter((p) => p.fornecedorId !== f.id) }));
          router.push("/mais/fornecedores");
        }}
      >
        Remover fornecedor
      </button>
    </main>
  );
}
