import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const chave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

let cliente: SupabaseClient | null = null;

/** Retorna null quando a nuvem não está configurada: o app segue só no aparelho. */
export function supabase(): SupabaseClient | null {
  if (!url || !chave || typeof window === "undefined") return null;
  cliente ??= createClient(url, chave, { auth: { persistSession: true, detectSessionInUrl: true, flowType: "implicit" } });
  return cliente;
}

export const nuvemConfigurada = Boolean(url && chave);
