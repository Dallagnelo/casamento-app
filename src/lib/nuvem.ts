"use client";

import { useSyncExternalStore } from "react";
import type { RealtimeChannel, User } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import { lerEstado, quandoMudarLocal, substituir } from "./store";
import type { Estado } from "./types";

export type Sinc = {
  usuario: User | null;
  casamentoId: string | null;
  codigo: string | null;
  situacao: "desligada" | "carregando" | "sem-casamento" | "ok" | "salvando" | "erro";
  erro: string | null;
};

let sinc: Sinc = { usuario: null, casamentoId: null, codigo: null, situacao: "desligada", erro: null };
const ouvintes = new Set<() => void>();
const set = (p: Partial<Sinc>) => {
  sinc = { ...sinc, ...p };
  ouvintes.forEach((o) => o());
};

export function useSinc() {
  return useSyncExternalStore(
    (o) => {
      ouvintes.add(o);
      return () => ouvintes.delete(o);
    },
    () => sinc,
    () => sinc,
  );
}

let iniciado = false;
let canal: RealtimeChannel | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
let ultimoEnviado = "";

const temConteudo = (e: Estado) => Boolean(e.casamento) || e.convidados.length > 0 || e.fornecedores.length > 0;

export function iniciarNuvem() {
  const sb = supabase();
  if (!sb || iniciado) return;
  iniciado = true;
  set({ situacao: "carregando" });

  sb.auth.onAuthStateChange((_ev, sessao) => {
    const u = sessao?.user ?? null;
    if (u?.id === sinc.usuario?.id && sinc.situacao !== "carregando") return;
    set({ usuario: u });
    if (u) setTimeout(() => void carregar(), 0);
    else {
      canal?.unsubscribe();
      canal = null;
      set({ casamentoId: null, codigo: null, situacao: "desligada" });
    }
  });

  quandoMudarLocal((e) => {
    if (!sinc.casamentoId) return;
    if (timer) clearTimeout(timer);
    set({ situacao: "salvando" });
    timer = setTimeout(() => void enviar(e), 700);
  });
}

async function carregar() {
  const sb = supabase();
  if (!sb || !sinc.usuario) return;
  set({ situacao: "carregando", erro: null });
  const { data: m, error } = await sb.from("membros").select("casamento_id").eq("user_id", sinc.usuario.id).limit(1).maybeSingle();
  if (error) return set({ situacao: "erro", erro: error.message });
  if (!m) return set({ situacao: "sem-casamento", casamentoId: null, codigo: null });
  await abrir(m.casamento_id);
}

async function abrir(id: string) {
  const sb = supabase()!;
  const { data, error } = await sb.from("casamentos").select("id, codigo, estado").eq("id", id).single();
  if (error) return set({ situacao: "erro", erro: error.message });
  set({ casamentoId: data.id, codigo: data.codigo });
  const remoto = data.estado as Estado;
  const local = lerEstado();
  if (remoto && remoto.versao === 1) {
    ultimoEnviado = JSON.stringify(remoto);
    substituir(remoto);
  } else if (temConteudo(local)) {
    await enviar(local);
  }
  set({ situacao: "ok" });
  canal?.unsubscribe();
  canal = sb
    .channel(`casamento-${id}`)
    .on("postgres_changes", { event: "UPDATE", schema: "public", table: "casamentos", filter: `id=eq.${id}` }, (p) => {
      const novo = (p.new as { estado: Estado }).estado;
      const txt = JSON.stringify(novo);
      if (txt !== ultimoEnviado && novo?.versao === 1) {
        ultimoEnviado = txt;
        substituir(novo);
      }
    })
    .subscribe();
}

async function enviar(e: Estado) {
  const sb = supabase();
  if (!sb || !sinc.casamentoId) return;
  const txt = JSON.stringify(e);
  if (txt === ultimoEnviado) return set({ situacao: "ok" });
  const { error } = await sb.from("casamentos").update({ estado: e }).eq("id", sinc.casamentoId);
  if (error) return set({ situacao: "erro", erro: "Não foi possível salvar na nuvem. As mudanças continuam neste aparelho." });
  ultimoEnviado = txt;
  set({ situacao: "ok", erro: null });
}

export async function enviarCodigo(email: string) {
  const sb = supabase()!;
  const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin + "/mais/conta" } });
  return error?.message ?? null;
}

export async function confirmarCodigo(email: string, token: string) {
  const sb = supabase()!;
  const { error } = await sb.auth.verifyOtp({ email, token, type: "email" });
  return error ? "Código inválido ou vencido. Peça um novo." : null;
}

export async function criarCasamento() {
  const sb = supabase()!;
  const id = crypto.randomUUID();
  const { error } = await sb.from("casamentos").insert({ id, estado: lerEstado() });
  if (error) return error.message;
  const r = await sb.from("membros").insert({ casamento_id: id });
  if (r.error) return r.error.message;
  await abrir(id);
  return null;
}

export async function entrarComCodigo(codigo: string) {
  const sb = supabase()!;
  const { data, error } = await sb.rpc("entrar_no_casamento", { p_codigo: codigo });
  if (error) return error.message.includes("não encontrado") ? "Esse código não existe. Confira com quem te convidou." : error.message;
  await abrir(data as string);
  return null;
}

export async function sair() {
  await supabase()?.auth.signOut();
}
