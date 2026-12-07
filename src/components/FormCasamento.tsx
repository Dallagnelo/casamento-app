"use client";

import { useState } from "react";
import { atualizar } from "@/lib/store";
import type { Casamento } from "@/lib/types";
import { numero } from "./ui";

export function FormCasamento({ inicial, aoSalvar, rotulo }: { inicial: Casamento | null; aoSalvar?: () => void; rotulo: string }) {
  const [nome1, setNome1] = useState(inicial?.nome1 ?? "");
  const [nome2, setNome2] = useState(inicial?.nome2 ?? "");
  const [data, setData] = useState(inicial?.data ?? "");
  const [total, setTotal] = useState(inicial?.orcamentoTotal ? String(inicial.orcamentoTotal) : "");
  const pronto = nome1.trim() && nome2.trim() && data;

  return (
    <form
      className="form"
      style={{ borderBottom: 0 }}
      onSubmit={(e) => {
        e.preventDefault();
        if (!pronto) return;
        atualizar((s) => ({ ...s, casamento: { nome1: nome1.trim(), nome2: nome2.trim(), data, orcamentoTotal: numero(total) } }));
        aoSalvar?.();
      }}
    >
      <div className="dupla">
        <label className="campo">Seu nome<input value={nome1} onChange={(e) => setNome1(e.target.value)} autoComplete="given-name" required /></label>
        <label className="campo">Nome do seu amor<input value={nome2} onChange={(e) => setNome2(e.target.value)} required /></label>
      </div>
      <label className="campo">Data do casamento<input type="date" value={data} onChange={(e) => setData(e.target.value)} required /></label>
      <label className="campo">Orçamento total (opcional)<input inputMode="numeric" placeholder="R$ 0" value={total} onChange={(e) => setTotal(e.target.value)} /></label>
      <button className="btn" type="submit" disabled={!pronto} style={{ alignSelf: "flex-start" }}>{rotulo}</button>
    </form>
  );
}
