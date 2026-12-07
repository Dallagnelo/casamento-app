"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { atualizar, novoId, useEstado } from "@/lib/store";
import { Carregando, Filtro, Voltar } from "@/components/ui";
import { STATUS_TXT } from "@/lib/format";

export default function Fornecedores() {
  const e = useEstado();
  const router = useRouter();
  const [filtro, setFiltro] = useState<"todos" | "contratado" | "faltam">("todos");
  const [novo, setNovo] = useState(false);
  const [cat, setCat] = useState("");
  const [nome, setNome] = useState("");
  if (!e) return <Carregando />;

  const contratados = e.fornecedores.filter((f) => f.status === "contratado").length;
  const lista = e.fornecedores.filter((f) => filtro === "todos" || (filtro === "contratado" ? f.status === "contratado" : f.status !== "contratado"));
  const catNome = (id: string) => e.categorias.find((c) => c.id === id)?.nome ?? "Outros";

  return (
    <main className="tela">
      <Voltar href="/mais">Mais</Voltar>
      <h1 className="titulo">Fornecedores</h1>
      <p className="sub">{e.fornecedores.length ? `${contratados} de ${e.fornecedores.length} contratados` : "Nenhum fornecedor ainda"}</p>
      {e.fornecedores.length > 0 && (
        <Filtro rotulo="Filtrar fornecedores" valor={filtro} aoMudar={setFiltro} opcoes={[{ v: "todos", l: "Todos" }, { v: "contratado", l: "Contratados" }, { v: "faltam", l: "Faltam" }]} />
      )}
      <ul className="lista" style={{ marginTop: 8 }}>
        {lista.map((f) => {
          const parcelas = e.pagamentos.filter((p) => p.fornecedorId === f.id);
          return (
            <li key={f.id}>
              <Link href={`/mais/fornecedores/${f.id}`} className="linha" style={{ color: "inherit", textDecoration: "none" }}>
                <span className="texto"><span className="forte">{f.nome}</span><span className="detalhe">{catNome(f.categoriaId)}{parcelas.length ? `, ${parcelas.filter((p) => p.pago).length} de ${parcelas.length} parcelas pagas` : ""}</span></span>
                <span className={`status ${f.status === "contratado" ? "sim" : ""}`} style={{ padding: 0, minHeight: 0 }}>{STATUS_TXT[f.status]}</span>
              </Link>
            </li>
          );
        })}
      </ul>

      {novo ? (
        <form
          className="form"
          onSubmit={(ev) => {
            ev.preventDefault();
            if (!nome.trim()) return;
            const id = novoId("f");
            atualizar((s) => ({ ...s, fornecedores: [...s.fornecedores, { id, categoriaId: cat || s.categorias[0].id, nome: nome.trim(), telefone: "", status: "orcando", valor: 0, notas: "" }] }));
            router.push(`/mais/fornecedores/${id}`);
          }}
        >
          <label className="campo">Categoria<select value={cat} onChange={(ev) => setCat(ev.target.value)}>{e.categorias.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</select></label>
          <label className="campo">Nome do fornecedor<input value={nome} onChange={(ev) => setNome(ev.target.value)} autoFocus required /></label>
          <div className="acoes" style={{ marginTop: 0 }}>
            <button className="btn" type="submit">Adicionar fornecedor</button>
            <button className="btn btn-sec" type="button" onClick={() => setNovo(false)}>Cancelar</button>
          </div>
        </form>
      ) : (
        <button className="btn btn-sec" type="button" style={{ alignSelf: "flex-start", marginTop: 18 }} onClick={() => { setCat(e.categorias[0]?.id ?? ""); setNovo(true); }}>Adicionar fornecedor</button>
      )}
    </main>
  );
}
