import type { TurmaMeta, NivelProducao } from '../types/portfolio';

export const SCHOOL_INFO = {
  nome: 'E.E. PEI Prof.ª Marisa de Mello',
  diretoria: 'URE / Diretoria de Ensino Leste 4 — SEDUC/SP',
  avaliacao: '5ª Sondagem Final de Produção Textual — 2026',
  ciclo: 'Anos Iniciais — 3º, 4º e 5º Anos',
  coordenacao: 'CGPG Ivan Campos de Sousa Junior',
  autorOrientador: 'Edimilson Ribeiro — Subsecretaria Pedagógica (SUPED / COAIN)',
};

export const TURMAS_META: TurmaMeta[] = [
  {
    codigo: '3A',
    nome: '3º Ano A',
    professora: 'Prof.ª Fernanda',
    ano: 3,
    cicloLabel: 'Anos Iniciais — 3º Ano',
    genero: 'Reescrita de Final de Conto Tradicional',
    propostaTitulo: 'Os Sete Corvos (Irmãos Grimm)',
    propostaResumo:
      'A leitura é interrompida no momento em que a menina entra na montanha de vidro e conversa com o anão. Os estudantes reescrevem os episódios finais: o jantar nos 7 pratos e copos, o anel deixado no último copo, a chegada dos corvos, o reconhecimento do anel, a quebra do feitiço e o retorno para casa.',
    corPrimaria: '#be123c',
    corBadge: 'rose',
    totalLista: 31,
  },
  {
    codigo: '4A',
    nome: '4º Ano A',
    professora: 'Prof.ª Priscila',
    ano: 4,
    cicloLabel: 'Anos Iniciais — 4º Ano',
    genero: 'Relato Pessoal de Experiência Vivida',
    propostaTitulo: 'Uma brincadeira ou um jogo com amigos',
    propostaResumo:
      'Relato em 1ª pessoa sobre uma brincadeira ou jogo vivido com amigos (na escola, rua ou bairro), situando onde e quando aconteceu, quem participou, a sequência de fatos, os sentimentos envolvidos e o encerramento da experiência.',
    corPrimaria: '#047857',
    corBadge: 'emerald',
    totalLista: 33,
  },
  {
    codigo: '5A',
    nome: '5º Ano A',
    professora: 'Prof.ª Karine',
    ano: 5,
    cicloLabel: 'Anos Iniciais — 5º Ano',
    genero: 'Carta de Reclamação',
    propostaTitulo: 'Falta de segurança na travessia em frente à escola',
    propostaResumo:
      'Carta de reclamação dirigida ao prefeito ou prefeita da cidade apresentando o problema da alta velocidade e falta de sinalização em frente à escola, argumentando sobre os riscos aos estudantes e propondo soluções concretas de forma respeitosa.',
    corPrimaria: '#1d4ed8',
    corBadge: 'blue',
    totalLista: 33,
  },
  {
    codigo: '5B',
    nome: '5º Ano B',
    professora: 'Prof.ª Danielle',
    ano: 5,
    cicloLabel: 'Anos Iniciais — 5º Ano',
    genero: 'Carta de Reclamação',
    propostaTitulo: 'Falta de segurança na travessia em frente à escola',
    propostaResumo:
      'Carta de reclamação dirigida ao prefeito ou prefeita da cidade apresentando o problema da alta velocidade e falta de sinalização em frente à escola, argumentando sobre os riscos aos estudantes e propondo soluções concretas de forma respeitosa.',
    corPrimaria: '#6d28d9',
    corBadge: 'violet',
    totalLista: 31,
  },
];

export interface NivelInfo {
  nivel: NivelProducao;
  titulo: string;
  subtitulo: string;
  corHex: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  descricao3Ano: string;
  descricao4Ano: string;
  descricao5Ano: string;
}

export const NIVEIS_INFO: NivelInfo[] = [
  {
    nivel: 5,
    titulo: 'Nível 5',
    subtitulo: 'Domínio do Gênero e Expressividade',
    corHex: '#059669',
    bgClass: 'bg-emerald-500/12 dark:bg-emerald-500/20',
    textClass: 'text-emerald-700 dark:text-emerald-300',
    borderClass: 'border-emerald-500/30',
    descricao3Ano:
      'Reescrita rica, fluida e expressiva com os principais episódios finais encadeados, boa coesão narrativa e desfecho completo.',
    descricao4Ano:
      'Relato em 1ª pessoa bem contextualizado, com sequência temporal clara, reflexões/sentimentos e ótimo domínio linguístico.',
    descricao5Ano:
      'Carta completa e persuasiva, problema bem contextualizado, argumentação consistente sobre os riscos, soluções concretas e despedida formal.',
  },
  {
    nivel: 4,
    titulo: 'Nível 4',
    subtitulo: 'Boa Compreensão e Coerência',
    corHex: '#0284c7',
    bgClass: 'bg-sky-500/12 dark:bg-sky-500/20',
    textClass: 'text-sky-700 dark:text-sky-300',
    borderClass: 'border-sky-500/30',
    descricao3Ano:
      'Reescrita coerente que garante a sequência dos episódios até o final da história, mesmo com desvios ortográficos ou parágrafos em consolidação.',
    descricao4Ano:
      'Relato pessoal em 1ª pessoa com sequência lógica clara e menção a sentimentos/efeitos, com poucas inadequações que não afetam a leitura.',
    descricao5Ano:
      'Carta clara que cumpre a função comunicativa (identifica destinatário, expõe problema/risco e pede providências), com pequenas oscilações formais.',
  },
  {
    nivel: 3,
    titulo: 'Nível 3',
    subtitulo: 'Compreensão Razoável em Desenvolvimento',
    corHex: '#d97706',
    bgClass: 'bg-amber-500/12 dark:bg-amber-500/20',
    textClass: 'text-amber-700 dark:text-amber-300',
    borderClass: 'border-amber-500/30',
    descricao3Ano:
      'Retoma ao menos dois episódios reconhecíveis do final do conto, com intenção narrativa preservada, mas de forma resumida ou com escrita fonética mais densa.',
    descricao4Ano:
      'Compreende o tema do relato em ordem temporal simples, geralmente em bloco único e com poucos detalhes ou conectivos.',
    descricao5Ano:
      'Identifica a intenção de reclamar ao prefeito e pede solução, porém com texto muito breve, argumentação inicial ou maiores desvios.',
  },
  {
    nivel: 2,
    titulo: 'Nível 2',
    subtitulo: 'Escrita Alfabética Inicial e Organização Elementar',
    corHex: '#ea580c',
    bgClass: 'bg-orange-500/12 dark:bg-orange-500/20',
    textClass: 'text-orange-700 dark:text-orange-300',
    borderClass: 'border-orange-500/30',
    descricao3Ano:
      'Escrita alfabética inicial com fragmentos ou palavras/frases soltas sobre o conto, sem encadeamento narrativo completo.',
    descricao4Ano:
      'Tentativa fragmentada de relatar experiências, com fortes instabilidades ortográficas/segmentação e pouca articulação entre ideias.',
    descricao5Ano:
      'Escrita alfabética inicial com menção frágil ao tema, sem estruturar claramente o gênero carta de reclamação.',
  },
  {
    nivel: 1,
    titulo: 'Nível 1',
    subtitulo: 'Processo Inicial de Aquisição da Escrita',
    corHex: '#dc2626',
    bgClass: 'bg-red-500/12 dark:bg-red-500/20',
    textClass: 'text-red-700 dark:text-red-300',
    borderClass: 'border-red-500/30',
    descricao3Ano:
      'Escrita pré-silábica/silábica sem domínio do princípio alfabético ou registro que inviabiliza a leitura compreensiva.',
    descricao4Ano:
      'Letras soltas, desenhos ou escritas iniciais sem segmentação que impeçam identificar fatos vivenciados.',
    descricao5Ano:
      'Registro em aquisição inicial da escrita alfabética, sem possibilidade de identificar interlocutor, problema ou pedido.',
  },
];

export const CRITERIOS_3ANO_LABELS: Record<string, string> = {
  ep1_anao_jantar: '1. Encontro com o anão / jantar servido',
  ep2_prova_comida: '2. Menina prova os pratos e copos',
  ep3_anel_copo: '3. Anel deixado no último copo',
  ep4_chegada_corvos: '4. Chegada dos corvos e estranhamento',
  ep5_reconhece_anel: '5. Reconhecimento do anel pelos corvos',
  ep6_desfecho_feliz: '6. Quebra do feitiço e volta para casa',
};

export const CRITERIOS_4ANO_LABELS: Record<string, string> = {
  r1_brincadeira: '1. Identificação da brincadeira ou experiência',
  r2_onde_quando: '2. Localização no espaço e/ou no tempo',
  r3_quem: '3. Pessoas e amigos participantes',
  r4_sequencia: '4. Sequência temporal dos fatos em 1ª pessoa',
  r5_sentimentos: '5. Expressão de sentimentos e apreciações',
  r6_desfecho: '6. Desfecho / encerramento da experiência',
};

export const CRITERIOS_5ANO_LABELS: Record<string, string> = {
  c1_estrutura_carta: '1. Estrutura de carta (data/saudação/despedida)',
  c2_identificacao_contexto: '2. Identificação do remetente / escola',
  c3_explica_problema: '3. Explicação clara do problema na via',
  c4_argumenta_risco: '4. Argumentação sobre riscos aos estudantes',
  c5_pede_sugere_solucao: '5. Pedido de providências e soluções',
  c6_tom_respeitoso: '6. Linguagem respeitosa ao destinatário',
};

export const ORIENTADOR_PROPOSTAS = [
  {
    ano: '3º Ano — Ensino Fundamental',
    turma: '3º Ano A (Prof.ª Fernanda)',
    genero: 'Reescrita de Final de Conto Tradicional',
    habilidade: '(EF35LP25A) Planejar e produzir, com certa autonomia, contos, fábulas, lendas, mantendo narrador, personagem, enredo, tempo, espaço e ambiente.',
    textoBase: 'Conto "Os sete corvos" (Irmãos Grimm, trad. Íside Bonini).',
    episodios: [
      'A menina entra na montanha e conversa com o anão.',
      'O anão serve o jantar dos sete corvos em sete pratos e sete copos.',
      'Ela experimenta um pouco de cada prato e copo.',
      'A menina deixa cair o anel dos pais no último copo.',
      'Os corvos chegam, notam que comeram/beberam e o sétimo reconhece o anel.',
      'A menina aparece atrás da porta, o feitiço é desfeito e voltam para casa.',
    ],
  },
  {
    ano: '4º Ano — Ensino Fundamental',
    turma: '4º Ano A (Prof.ª Priscila)',
    genero: 'Relato Pessoal de Experiência Vivida',
    habilidade: 'Campo da vida cotidiana — Currículo Paulista: relatar acontecimentos vividos em 1ª pessoa em ordem temporal, expressando sentimentos.',
    textoBase: 'Tema: "Uma brincadeira ou um jogo com amigos".',
    episodios: [
      'Qual era a brincadeira ou o jogo.',
      'Onde e quando a experiência aconteceu.',
      'Quem estava junto (amigos, colegas ou familiares).',
      'O que aconteceu durante a brincadeira em ordem temporal.',
      'Como o estudante se sentiu.',
      'Como esse momento terminou e por que foi marcante.',
    ],
  },
  {
    ano: '5º Ano — Ensino Fundamental',
    turma: '5º Ano A (Prof.ª Karine) & 5º Ano B (Prof.ª Danielle)',
    genero: 'Carta de Reclamação (Campo da Vida Pública)',
    habilidade: 'Tipologia predominante do argumentar (Dolz & Schneuwly) — exercício inicial de cidadania e reivindicação formal.',
    textoBase: 'Situação-problema: "Falta de segurança na travessia em frente à escola".',
    episodios: [
      'Apresentar o motivo da carta ao prefeito ou à prefeita.',
      'Explicar o problema (alta velocidade e falta de sinalização).',
      'Dizer como a situação coloca em risco estudantes, famílias e equipe.',
      'Explicar por que o problema precisa ser resolvido com urgência.',
      'Solicitar providências e sugerir uma ou mais soluções concretas.',
      'Empregar linguagem respeitosa e fechamento com despedida e assinatura.',
    ],
  },
];
