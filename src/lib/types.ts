export type Lado = "1" | "2" | "ambos";
export type Rsvp = "sim" | "pendente" | "nao";
export type StatusFornecedor = "falta" | "orcando" | "contratado";

export interface Casamento {
  nome1: string;
  nome2: string;
  data: string; // AAAA-MM-DD
  orcamentoTotal: number;
}

export interface Tarefa {
  id: string;
  titulo: string;
  mesesAntes: number;
  responsavel: string;
  feita: boolean;
}

export interface Categoria {
  id: string;
  nome: string;
  previsto: number;
}

export interface Fornecedor {
  id: string;
  categoriaId: string;
  nome: string;
  telefone: string;
  status: StatusFornecedor;
  valor: number;
  notas: string;
}

export interface Pagamento {
  id: string;
  fornecedorId: string;
  descricao: string;
  valor: number;
  vencimento: string; // AAAA-MM-DD
  pago: boolean;
}

export interface Convidado {
  id: string;
  nome: string;
  pessoas: number;
  lado: Lado;
  detalhe: string;
  rsvp: Rsvp;
}

export interface Documento {
  id: string;
  pessoa: "1" | "2";
  titulo: string;
  ok: boolean;
}

export interface Estado {
  versao: 1;
  casamento: Casamento | null;
  tarefas: Tarefa[];
  categorias: Categoria[];
  fornecedores: Fornecedor[];
  pagamentos: Pagamento[];
  convidados: Convidado[];
  documentos: Documento[];
  testemunhas: string[];
}
