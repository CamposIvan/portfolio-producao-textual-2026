import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Compass,
  Download,
  Printer,
  Users,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  BookMarked,
} from 'lucide-react';
import type { StudentRecord } from '../types/portfolio';
import { exportStudentsToCsv } from '../utils/exportCsv';

interface Transition2027ViewProps {
  students: StudentRecord[];
  onSelectStudent: (student: StudentRecord) => void;
}

export const Transition2027View: React.FC<Transition2027ViewProps> = ({
  students,
  onSelectStudent,
}) => {
  const groups = useMemo(() => {
    const evals = students.filter((s) => s.nivel !== null);
    const evals3 = evals.filter((s) => s.turma === '3A');
    const evals4 = evals.filter((s) => s.turma === '4A');
    const evals5 = evals.filter((s) => s.turma === '5A' || s.turma === '5B');
    const pct3N45 = evals3.length
      ? Math.round((evals3.filter((s) => (s.nivel ?? 0) >= 4).length / evals3.length) * 100)
      : 0;
    const pct4N45 = evals4.length
      ? Math.round((evals4.filter((s) => (s.nivel ?? 0) >= 4).length / evals4.length) * 100)
      : 0;
    const pct5N45 = evals5.length
      ? ((evals5.filter((s) => (s.nivel ?? 0) >= 4).length / evals5.length) * 100)
          .toFixed(1)
          .replace('.', ',')
      : '0,0';

    return {
      n45: evals.filter((s) => (s.nivel ?? 0) >= 4),
      n3: evals.filter((s) => s.nivel === 3),
      n12: evals.filter((s) => (s.nivel ?? 0) <= 2),
      ausentes3: students.filter((s) => s.turma === '3A' && s.status === 'ausente'),
      ausentes4: students.filter((s) => s.turma === '4A' && s.status === 'ausente'),
      ausentes5: students.filter(
        (s) => (s.turma === '5A' || s.turma === '5B') && s.status === 'ausente'
      ),
      evals3Count: evals3.length,
      pct3N45,
      evals4Count: evals4.length,
      pct4N45,
      evals5Count: evals5.length,
      pct5N45,
    };
  }, [students]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Header + Export Actions */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
            <Compass className="h-3.5 w-3.5" />
            Continuidade das Aprendizagens • Planejamento 2027
          </span>
          <h2 className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
            Síntese de Transição & Agrupamentos Produtivos
          </h2>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
            Subsídios da 5ª Sondagem Final para o acolhimento pedagógico em 2027 nos Anos Iniciais e
            Anos Finais — abrangendo a passagem 3º → 4º ano, 4º → 5º ano e 5º → 6º ano.
          </p>
        </div>

        <div className="no-print flex flex-wrap gap-2.5">
          <button
            onClick={() => exportStudentsToCsv(students, 'portfolio-completo-2026-pei-marisa.csv')}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Download className="h-4 w-4" />
            Exportar Tudo (CSV / Excel)
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Printer className="h-4 w-4" />
            Imprimir Síntese
          </button>
        </div>
      </div>

      {/* Transition Cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-rose-200/80 bg-white p-5 shadow-sm dark:border-rose-500/20 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-rose-700 dark:text-rose-300">
            <BookMarked className="h-5 w-5" />
            <h3 className="text-base font-extrabold">
              Transição 3º Ano A <ArrowRight className="inline h-4 w-4" /> 4º Ano (2027)
            </h3>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            Os {groups.evals3Count} estudantes avaliados do 3º Ano A demonstraram excelente compreensão do enredo de{' '}
            <em>“Os Sete Corvos”</em> ({groups.pct3N45}% nos Níveis 4 e 5). Para 2027, o foco no gênero{' '}
            <strong>Relato Pessoal</strong> e nas oficinas de escrita deve priorizar:
          </p>
          <ul className="mt-3 space-y-2 text-xs text-slate-700 dark:text-slate-300">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              <span>
                <strong>Paragrafação e Pontuação de Diálogo:</strong> apoiar estudantes que já
                escrevem narrativas longas e coerentes em bloco único a organizar cenas em
                parágrafos e marcar falas.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              <span>
                <strong>Ampliação de Conectivos:</strong> substituir marcadores orais (“aí”, “e”,
                “então”) por articuladores temporais variados (“em seguida”, “logo depois”, “por
                fim”).
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              <span>
                <strong>Revisão Compartilhada:</strong> duplas produtivas para leitura em voz alta e
                ajuste de segmentação e regularidades ortográficas (M antes de P/B, dígrafos e
                finais em U/L).
              </span>
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-emerald-200/80 bg-white p-5 shadow-sm dark:border-emerald-500/20 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
            <BookMarked className="h-5 w-5" />
            <h3 className="text-base font-extrabold">
              Transição 4º Ano A <ArrowRight className="inline h-4 w-4" /> 5º Ano (2027)
            </h3>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            Os {groups.evals4Count} relatos pessoais analisados no 4º Ano A evidenciam forte protagonismo autoral, voz em 1ª pessoa e
            envolvimento afetivo com as experiências vividas ({groups.pct4N45}% em N4–N5). Para o salto ao 5º Ano e aos gêneros da
            vida pública (como a <em>Carta de Reclamação</em>), recomenda-se trabalhar:
          </p>
          <ul className="mt-3 space-y-2 text-xs text-slate-700 dark:text-slate-300">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              <span>
                <strong>Do Relato ao Argumento:</strong> aproveitar a habilidade de contextualizar
                fatos vividos para estruturar justificativas, causas e pedidos formais em situações do
                cotidiano escolar.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              <span>
                <strong>Organização em Parágrafos & Pontuação:</strong> orientar a divisão entre
                introdução (onde/quando/com quem), desenvolvimento e desfecho reflexivo, refinando o
                uso de vírgulas e ponto final.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              <span>
                <strong>Coesão e Revisão Ortográfica:</strong> substituir repetições de “e” / “aí”
                por conectivos temporais e explicativos e ampliar o repertório ortográfico regular.
              </span>
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-indigo-200/80 bg-white p-5 shadow-sm dark:border-indigo-500/20 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300">
            <Sparkles className="h-5 w-5" />
            <h3 className="text-base font-extrabold">
              Dossiê 5º Anos A & B <ArrowRight className="inline h-4 w-4" /> 6º Ano Anos Finais
            </h3>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            Conforme destaca o Documento Orientador (p. 4), o registro dos saberes construídos no 5º
            ano apoia o acolhimento pela equipe dos Anos Finais. Nas {groups.evals5Count} cartas analisadas (5ºA e
            5ºB), destaca-se forte protagonismo cidadão e argumentação coerente ({groups.pct5N45}% em N4–N5):
          </p>
          <ul className="mt-3 space-y-2 text-xs text-slate-700 dark:text-slate-300">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
              <span>
                <strong>Aprofundamento Argumentativo:</strong> avançar da exposição direta do
                problema para parágrafos com causa, consequência, exemplos e contra-argumentação.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
              <span>
                <strong>Adequação de Registro Formal:</strong> consolidar fórmulas de tratamento e
                fechamento em gêneros do campo da vida pública, reduzindo marcas coloquiais.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
              <span>
                <strong>Acompanhamento Focalizado:</strong> priorizar retomada diagnóstica no
                acolhimento de fevereiro para estudantes em Nível 3 e estudantes ausentes na
                sondagem.
              </span>
            </li>
          </ul>
        </div>
      </div>

      {/* Productive Grouping Tiers */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {[
          {
            title: 'Grupo A — Consolidação & Autoria (N4 e N5)',
            desc: 'Estudantes com bom domínio do gênero. Foco em refinamento estilístico, paragrafação e revisão autônoma.',
            list: groups.n45,
            badgeClass:
              'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-200 dark:border-emerald-500/20',
          },
          {
            title: 'Grupo B — Expansão & Coesão (Nível 3)',
            desc: 'Estudantes que compreendem a proposta, necessitando ampliar justificativas, conectivos e extensão textual.',
            list: groups.n3,
            badgeClass:
              'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/30 dark:text-amber-200 dark:border-amber-500/20',
          },
          {
            title: 'Grupo C — Mediação Focalizada (N1–N2 e Ausentes)',
            desc: 'Estudantes em consolidação da estrutura frasal/sequência narrativa ou sem produção digitalizada nesta aplicação.',
            list: [...groups.n12, ...groups.ausentes3, ...groups.ausentes4, ...groups.ausentes5],
            badgeClass:
              'bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-950/30 dark:text-orange-200 dark:border-orange-500/20',
          },
        ].map((grp) => (
          <div
            key={grp.title}
            className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between gap-2">
              <h4 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900 dark:text-white">
                <Users className="h-4 w-4 text-indigo-500" />
                {grp.title}
              </h4>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                {grp.list.length}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{grp.desc}</p>

            <div className="mt-4 max-h-64 space-y-1.5 overflow-y-auto pr-1">
              {grp.list.map((st) => (
                <button
                  key={st.id}
                  onClick={() => onSelectStudent(st)}
                  className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-semibold transition hover:opacity-85 ${grp.badgeClass}`}
                >
                  <span className="truncate pr-2">{st.nomeCompleto}</span>
                  <span className="shrink-0 text-[11px] font-bold">
                    {st.turmaNome} • {st.nivel ? `N${st.nivel}` : 'Ausente'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};
