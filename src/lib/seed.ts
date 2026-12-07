import type { Estado, Tarefa, Categoria, Documento } from "./types";

let n = 0;
const id = (p: string) => `${p}-${++n}`;

const t = (mesesAntes: number, titulo: string, responsavel = "Os dois"): Tarefa => ({
  id: id("t"),
  titulo,
  mesesAntes,
  responsavel,
  feita: false,
});

export const TAREFAS_PADRAO: Tarefa[] = [
  t(12, "Definir a data e o estilo da festa"),
  t(12, "Combinar o orçamento total"),
  t(12, "Fazer a primeira lista de convidados"),
  t(12, "Visitar e reservar o local da festa"),
  t(12, "Reservar a igreja ou o local da cerimônia"),
  t(12, "Contratar a assessoria ou cerimonial"),
  t(9, "Fechar o buffet"),
  t(9, "Contratar fotografia e vídeo"),
  t(9, "Contratar banda ou DJ"),
  t(9, "Escolher padrinhos e madrinhas"),
  t(9, "Enviar o save the date"),
  t(6, "Escolher o vestido"),
  t(6, "Contratar a decoração"),
  t(6, "Fechar bolo e doces"),
  t(6, "Montar a lista de presentes"),
  t(6, "Reservar a lua de mel"),
  t(3, "Dar entrada na habilitação no cartório"),
  t(3, "Enviar os convites"),
  t(3, "Escolher o traje do noivo"),
  t(3, "Fazer a degustação do buffet"),
  t(3, "Definir as músicas da cerimônia"),
  t(1, "Confirmar presença dos convidados"),
  t(1, "Montar o mapa de mesas"),
  t(1, "Fazer a prova final dos trajes"),
  t(1, "Passar o roteiro do dia para os fornecedores"),
  t(0, "Separar os pagamentos do dia"),
  t(0, "Montar a mala da lua de mel"),
  t(0, "Descansar e aproveitar"),
];

const c = (nome: string): Categoria => ({ id: id("c"), nome, previsto: 0 });

export const CATEGORIAS_PADRAO: Categoria[] = [
  c("Local e cerimônia"),
  c("Buffet e bebidas"),
  c("Decoração e flores"),
  c("Foto e vídeo"),
  c("Música"),
  c("Trajes e beleza"),
  c("Convites e papelaria"),
  c("Lua de mel"),
  c("Outros"),
];

const d = (pessoa: "1" | "2", titulo: string): Documento => ({ id: id("d"), pessoa, titulo, ok: false });

export const DOCUMENTOS_PADRAO: Documento[] = (["1", "2"] as const).flatMap((p) => [
  d(p, "Certidão de nascimento atualizada"),
  d(p, "RG e CPF"),
  d(p, "Comprovante de residência"),
]);

export function estadoInicial(): Estado {
  return {
    versao: 1,
    casamento: null,
    tarefas: TAREFAS_PADRAO.map((x) => ({ ...x })),
    categorias: CATEGORIAS_PADRAO.map((x) => ({ ...x })),
    fornecedores: [],
    pagamentos: [],
    convidados: [],
    documentos: DOCUMENTOS_PADRAO.map((x) => ({ ...x })),
    testemunhas: ["", ""],
  };
}
