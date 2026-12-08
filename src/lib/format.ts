const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
export const reais = (v: number) => moeda.format(v || 0);

export function parseData(iso: string) {
  const [a, m, d] = iso.split("-").map(Number);
  return new Date(a, m - 1, d);
}

export function hoje() {
  const h = new Date();
  return new Date(h.getFullYear(), h.getMonth(), h.getDate());
}

export function diasAte(iso: string) {
  return Math.round((parseData(iso).getTime() - hoje().getTime()) / 86400000);
}

export function addDias(iso: string, dias: number) {
  const d = parseData(iso);
  d.setDate(d.getDate() + dias);
  return d;
}

export const dataLonga = (d: Date) =>
  d.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
export const diaMes = (d: Date) => d.toLocaleDateString("pt-BR", { day: "numeric", month: "long" });
export const mesCurto = (d: Date) => d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "");
export const nomeMes = (d: Date) => d.toLocaleDateString("pt-BR", { month: "long" });

export function quandoFalta(iso: string) {
  const n = diasAte(iso);
  if (n < 0) return n === -1 ? "venceu ontem" : `venceu há ${-n} dias`;
  if (n === 0) return "hoje";
  if (n === 1) return "amanhã";
  if (n < 7) return parseData(iso).toLocaleDateString("pt-BR", { weekday: "long" });
  return `em ${n} dias`;
}

export const rotuloMeses = (m: number) =>
  m === 0 ? "Última semana" : m === 1 ? "1 mês antes" : `${m} meses antes`;

export function primeiroNome(nome: string) {
  return nome.trim().split(/\s+/)[0] || nome;
}

export const STATUS_TXT = { contratado: "Contratado", orcando: "Orçando", falta: "Falta" } as const;

export const PERIODOS = [12, 9, 6, 3, 1, 0];

/** Período do checklist em que o casal está agora (12, 9, 6, 3, 1 ou 0 meses antes). */
export function mesesAte(iso: string) {
  const faltam = Math.max(0, Math.ceil(diasAte(iso) / 30));
  return PERIODOS.find((m) => m <= faltam) ?? 0;
}

export function situacaoTarefa(mesesAntes: number, periodo: number): "atrasada" | "agora" | "depois" {
  return mesesAntes > periodo ? "atrasada" : mesesAntes === periodo ? "agora" : "depois";
}
