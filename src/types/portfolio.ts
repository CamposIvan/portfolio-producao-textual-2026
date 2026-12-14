export type TurmaCodigo = '3A' | '4A' | '5A' | '5B';

export type StatusProducao = 'avaliado' | 'ausente' | 'pendente_digitalizacao';

export type NivelProducao = 1 | 2 | 3 | 4 | 5;

export interface Criterios3Ano {
  ep1_anao_jantar: boolean;
  ep2_prova_comida: boolean;
  ep3_anel_copo: boolean;
  ep4_chegada_corvos: boolean;
  ep5_reconhece_anel: boolean;
  ep6_desfecho_feliz: boolean;
}

export interface Criterios4Ano {
  r1_brincadeira: boolean;
  r2_onde_quando: boolean;
  r3_quem: boolean;
  r4_sequencia: boolean;
  r5_sentimentos: boolean;
  r6_desfecho: boolean;
}

export interface Criterios5Ano {
  c1_estrutura_carta: boolean;
  c2_identificacao_contexto: boolean;
  c3_explica_problema: boolean;
  c4_argumenta_risco: boolean;
  c5_pede_sugere_solucao: boolean;
  c6_tom_respeitoso: boolean;
}

export type CriteriosAtendidos = Criterios3Ano | Criterios4Ano | Criterios5Ano;

export interface StudentRecord {
  id: string;
  turma: TurmaCodigo;
  turmaNome: string;
  professora: string;
  ano: 3 | 4 | 5;
  nomeCompleto: string;
  status: StatusProducao;
  imageUrls: string[];
  pdfUrl: string | null;
  paginas: number;
  nivel: NivelProducao | null;
  conceitoNivel: string | null;
  pontuacaoRubrica: number | null;
  criteriosAtendidos: CriteriosAtendidos | null;
  solucoesSugeridas?: string[];
  temaRelato?: string;
  transcricaoAproximada: string | null;
  trechoDestaque: string | null;
  analisePedagogica: string | null;
  pontosFortes: string[];
  sugestaoIntervencao: string[];
}

export interface TurmaMeta {
  codigo: TurmaCodigo;
  nome: string;
  professora: string;
  ano: 3 | 4 | 5;
  cicloLabel: string;
  genero: string;
  propostaTitulo: string;
  propostaResumo: string;
  corPrimaria: string;
  corBadge: string;
  totalLista: number;
}
