import type { StudentRecord } from '../types/portfolio';

export function exportStudentsToCsv(students: StudentRecord[], filename = 'portfolio-producao-textual-2026.csv') {
  const headers = [
    'Turma',
    'Professora',
    'Nome Completo',
    'Status',
    'Nivel (1-5)',
    'Conceito',
    'Pontuacao Rubrica',
    'Paginas',
    'Trecho Destaque',
    'Analise Pedagogica',
    'Pontos Fortes',
    'Sugestoes de Intervencao',
  ];

  const escapeCell = (val: string | number | null | undefined) => {
    const str = val === null || val === undefined ? '' : String(val);
    const cleaned = str.replace(/\r?\n/g, ' ').replace(/"/g, '""');
    return `"${cleaned}"`;
  };

  const statusLabel = (s: StudentRecord['status']) => {
    if (s === 'avaliado') return 'Avaliado';
    if (s === 'pendente_digitalizacao') return 'Aguardando digitalizacao';
    return 'Nao entregue / Ausente';
  };

  const rows = students.map((st) =>
    [
      st.turmaNome,
      st.professora,
      st.nomeCompleto,
      statusLabel(st.status),
      st.nivel ?? '',
      st.conceitoNivel ?? '',
      st.pontuacaoRubrica ?? '',
      st.paginas || '',
      st.trechoDestaque ?? '',
      st.analisePedagogica ?? '',
      st.pontosFortes.join(' | '),
      st.sugestaoIntervencao.join(' | '),
    ]
      .map(escapeCell)
      .join(';')
  );

  const csvContent = '\uFEFF' + [headers.map(escapeCell).join(';'), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
