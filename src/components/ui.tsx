"use client";

import Link from "next/link";
import type { ReactNode } from "react";

export function Check({ marcado, rotulo, aoMudar }: { marcado: boolean; rotulo: string; aoMudar: () => void }) {
  return (
    <button type="button" role="checkbox" aria-checked={marcado} aria-label={rotulo} className="check" onClick={aoMudar}>
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 12l5 5 9-10" />
      </svg>
    </button>
  );
}

export function Filtro<T extends string>({ rotulo, opcoes, valor, aoMudar }: { rotulo: string; opcoes: { v: T; l: string }[]; valor: T; aoMudar: (v: T) => void }) {
  return (
    <div className="filtro" role="group" aria-label={rotulo}>
      {opcoes.map((o) => (
        <button key={o.v} type="button" aria-pressed={valor === o.v} onClick={() => aoMudar(o.v)}>
          {o.l}
        </button>
      ))}
    </div>
  );
}

export function Voltar({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="voltar">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M15 18l-6-6 6-6" />
      </svg>
      {children}
    </Link>
  );
}

export function Seta() {
  return (
    <svg className="seta" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}

export function Carregando() {
  return <div className="tela" aria-busy="true" />;
}

export function iniciais(nome: string) {
  const p = nome.replace(/^(família|familia)\s+/i, "").trim().split(/\s+/).filter((x) => !/^(e|de|da|do|dos|das)$/i.test(x));
  return ((p[0]?.[0] ?? "") + (p[1]?.[0] ?? p[0]?.[1] ?? "")).toUpperCase();
}

export function numero(v: string) {
  const limpo = v.replace(/[^\d,.-]/g, "").replace(/\./g, "").replace(",", ".");
  const n = Number(limpo);
  return Number.isFinite(n) ? n : 0;
}
