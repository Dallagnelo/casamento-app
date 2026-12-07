"use client";

import { useRouter } from "next/navigation";
import { useEstado } from "@/lib/store";
import { Carregando, Voltar } from "@/components/ui";
import { FormCasamento } from "@/components/FormCasamento";

export default function Casal() {
  const e = useEstado();
  const router = useRouter();
  if (!e) return <Carregando />;
  return (
    <main className="tela">
      <Voltar href="/mais">Mais</Voltar>
      <h1 className="titulo">Dados do casamento</h1>
      <FormCasamento inicial={e.casamento} rotulo="Salvar" aoSalvar={() => router.push("/")} />
    </main>
  );
}
