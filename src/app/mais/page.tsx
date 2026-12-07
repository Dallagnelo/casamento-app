"use client";

import Link from "next/link";
import { useEstado } from "@/lib/store";
import { Carregando } from "@/components/ui";
import { useSinc } from "@/lib/nuvem";
import { nuvemConfigurada } from "@/lib/supabase";

export default function Mais() {
  const e = useEstado();
  const sinc = useSinc();
  if (!e) return <Carregando />;
  const contratados = e.fornecedores.filter((f) => f.status === "contratado").length;
  const docs = e.documentos.filter((d) => d.ok).length;
  const itens = [
    { href: "/mais/fornecedores", t: "Fornecedores", d: e.fornecedores.length ? `${contratados} de ${e.fornecedores.length} contratados` : "Nenhum cadastrado ainda" },
    { href: "/mais/cartorio", t: "Cartório", d: `${docs} de ${e.documentos.length} documentos prontos` },
    { href: "/mais/casal", t: "Dados do casamento", d: "Nomes, data e orçamento total" },
  ];
  if (nuvemConfigurada) {
    itens.unshift({
      href: "/mais/conta",
      t: "Conta e convite",
      d: !sinc.usuario ? "Entrar para salvar na nuvem e dividir com seu amor" : sinc.casamentoId ? (sinc.situacao === "erro" ? "Erro ao salvar na nuvem" : "Salvo na nuvem") : "Criar ou entrar em um casamento",
    });
  }
  return (
    <main className="tela">
      <h1 className="titulo">Mais</h1>
      <ul className="lista" style={{ marginTop: 18 }}>
        {itens.map((i) => (
          <li key={i.href}>
            <Link href={i.href} className="linha" style={{ color: "inherit", textDecoration: "none" }}>
              <span className="texto"><span className="forte">{i.t}</span><span className="detalhe">{i.d}</span></span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
