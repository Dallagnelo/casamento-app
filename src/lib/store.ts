"use client";

import { useSyncExternalStore } from "react";
import type { Estado } from "./types";
import { estadoInicial } from "./seed";

const CHAVE = "casamento:v1";
const ouvintes = new Set<() => void>();
let atual: Estado | null = null;

function ler(): Estado {
  if (atual) return atual;
  try {
    const bruto = window.localStorage.getItem(CHAVE);
    atual = bruto ? (JSON.parse(bruto) as Estado) : estadoInicial();
  } catch {
    atual = estadoInicial();
  }
  return atual;
}

const aoMudarLocal = new Set<(e: Estado) => void>();

function gravar(e: Estado) {
  atual = e;
  try {
    window.localStorage.setItem(CHAVE, JSON.stringify(e));
  } catch {
    /* armazenamento cheio ou bloqueado: mantém só em memória */
  }
  ouvintes.forEach((o) => o());
}

/** Mudança feita no aparelho: grava e avisa a sincronização. */
export function atualizar(fn: (e: Estado) => Estado) {
  gravar(fn(ler()));
  aoMudarLocal.forEach((cb) => cb(atual!));
}

/** Estado vindo da nuvem: grava sem reenviar. */
export function substituir(e: Estado) {
  gravar(e);
}

export function lerEstado() {
  return ler();
}

export function quandoMudarLocal(cb: (e: Estado) => void) {
  aoMudarLocal.add(cb);
  return () => aoMudarLocal.delete(cb);
}

function inscrever(o: () => void) {
  ouvintes.add(o);
  const aoMudarEmOutraAba = (ev: StorageEvent) => {
    if (ev.key === CHAVE) {
      atual = null;
      o();
    }
  };
  window.addEventListener("storage", aoMudarEmOutraAba);
  return () => {
    ouvintes.delete(o);
    window.removeEventListener("storage", aoMudarEmOutraAba);
  };
}

/** Retorna null durante a renderização no servidor e no primeiro paint. */
export function useEstado(): Estado | null {
  return useSyncExternalStore(inscrever, ler, () => null);
}

export function novoId(prefixo: string) {
  return `${prefixo}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
