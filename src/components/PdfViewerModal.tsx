import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Download,
  ExternalLink,
  CheckCircle2,
  Circle,
  Sparkles,
  BookOpen,
  FileText,
  Lightbulb,
  Quote,
  AlertCircle,
} from 'lucide-react';
import type { StudentRecord } from '../types/portfolio';
import {
  CRITERIOS_3ANO_LABELS,
  CRITERIOS_4ANO_LABELS,
  CRITERIOS_5ANO_LABELS,
  NIVEIS_INFO,
} from '../data/orientadorData';

interface PdfViewerModalProps {
  student: StudentRecord | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  hasPrev: boolean;
  hasNext: boolean;
  currentIndex: number;
  totalFiltered: number;
}

export const PdfViewerModal: React.FC<PdfViewerModalProps> = ({
  student,
  onClose,
  onPrev,
  onNext,
  hasPrev,
  hasNext,
  currentIndex,
  totalFiltered,
}) => {
  const [mobileTab, setMobileTab] = useState<'pdf' | 'analise'>('pdf');
  const [zoom, setZoom] = useState<number>(100);
  const [rotation, setRotation] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [imgLoading, setImgLoading] = useState<boolean>(false);
  const [imgError, setImgError] = useState<boolean>(false);

  useEffect(() => {
    if (!student) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && hasPrev) onPrev();
      if (e.key === 'ArrowRight' && hasNext) onNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [student, onClose, onPrev, onNext, hasPrev, hasNext]);

  useEffect(() => {
    setCurrentPage(1);
    setRotation(0);
    setZoom(100);
    setImgError(false);
    if (student?.imageUrls?.length) {
      setImgLoading(true);
    }
  }, [student?.id]);

  if (!student) return null;

  const images = student.imageUrls || [];
  const numPages = images.length || student.paginas || 0;
  const activeImgUrl = images[currentPage - 1] || null;
  const nivelInfo = NIVEIS_INFO.find((n) => n.nivel === student.nivel);
  const criteriosLabels =
    student.ano === 3
      ? CRITERIOS_3ANO_LABELS
      : student.ano === 4
        ? CRITERIOS_4ANO_LABELS
        : CRITERIOS_5ANO_LABELS;
  const criteriosEntries = student.criteriosAtendidos
    ? Object.entries(student.criteriosAtendidos)
    : [];

  return (
    <AnimatePresence>
      <motion.div
        key="modal-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-2 backdrop-blur-sm sm:p-4"
        onClick={onClose}
      >
        <motion.div
          key="modal-panel"
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 16 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          onClick={(e) => e.stopPropagation()}
          className="flex h-[94vh] w-full max-w-7xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        >
          {/* Top Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/90 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/90 sm:px-6">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-indigo-600/10 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                  {student.turmaNome} • {student.professora}
                </span>
                {nivelInfo ? (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${nivelInfo.bgClass} ${nivelInfo.textClass} ${nivelInfo.borderClass}`}
                  >
                    {nivelInfo.titulo} — {nivelInfo.subtitulo}
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {student.status === 'pendente_digitalizacao'
                      ? 'Aguardando digitalização'
                      : 'Não entregue / Ausente'}
                  </span>
                )}
              </div>
              <h2 className="mt-1 truncate text-base font-bold text-slate-900 dark:text-white sm:text-lg">
                {student.nomeCompleto}
              </h2>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="mr-1 hidden text-xs text-slate-500 dark:text-slate-400 sm:inline">
                {currentIndex + 1} de {totalFiltered}
              </span>
              <button
                onClick={onPrev}
                disabled={!hasPrev}
                title="Estudante anterior (←)"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <ChevronLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Anterior</span>
              </button>
              <button
                onClick={onNext}
                disabled={!hasNext}
                title="Próximo estudante (→)"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <span className="hidden sm:inline">Próximo</span>
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                onClick={onClose}
                title="Fechar (Esc)"
                className="ml-1 rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-200 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Mobile Tab Switcher */}
          <div className="flex border-b border-slate-200 bg-white lg:hidden dark:border-slate-800 dark:bg-slate-900">
            <button
              onClick={() => setMobileTab('pdf')}
              className={`flex flex-1 items-center justify-center gap-2 py-2.5 text-xs font-semibold transition ${
                mobileTab === 'pdf'
                  ? 'border-b-2 border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <FileText className="h-4 w-4" />
              Escrita Original ({numPages} pág.)
            </button>
            <button
              onClick={() => setMobileTab('analise')}
              className={`flex flex-1 items-center justify-center gap-2 py-2.5 text-xs font-semibold transition ${
                mobileTab === 'analise'
                  ? 'border-b-2 border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              Análise & Transcrição
            </button>
          </div>

          {/* Body */}
          <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-12">
            {/* Left: Original Handwritten Scan */}
            <div
              className={`flex min-h-0 flex-col border-r border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-950 lg:col-span-7 ${
                mobileTab === 'pdf' ? 'flex' : 'hidden lg:flex'
              }`}
            >
              {activeImgUrl || student.pdfUrl ? (
                <>
                  {/* Viewer Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white/80 px-4 py-2 dark:border-slate-800 dark:bg-slate-900/80">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => setZoom((z) => Math.max(60, z - 20))}
                        className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        title="Diminuir zoom"
                      >
                        <ZoomOut className="h-4 w-4" />
                      </button>
                      <span className="min-w-[44px] text-center text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {zoom}%
                      </span>
                      <button
                        onClick={() => setZoom((z) => Math.min(240, z + 20))}
                        className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        title="Aumentar zoom"
                      >
                        <ZoomIn className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setRotation((r) => (r + 90) % 360)}
                        className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        title="Girar 90°"
                      >
                        <RotateCw className="h-4 w-4" />
                      </button>

                      {numPages > 1 && (
                        <div className="ml-1 flex items-center gap-1.5 border-l border-slate-200 pl-3 dark:border-slate-700">
                          <button
                            onClick={() => {
                              setCurrentPage((p) => Math.max(1, p - 1));
                              setImgLoading(true);
                            }}
                            disabled={currentPage <= 1}
                            className="rounded border border-slate-200 px-2 py-1 text-xs font-medium disabled:opacity-40 dark:border-slate-700"
                          >
                            Pág. Ant.
                          </button>
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                            {currentPage} / {numPages}
                          </span>
                          <button
                            onClick={() => {
                              setCurrentPage((p) => Math.min(numPages, p + 1));
                              setImgLoading(true);
                            }}
                            disabled={currentPage >= numPages}
                            className="rounded border border-slate-200 px-2 py-1 text-xs font-medium disabled:opacity-40 dark:border-slate-700"
                          >
                            Próx. Pág.
                          </button>
                        </div>
                      )}
                    </div>

                    {student.pdfUrl && (
                      <div className="flex items-center gap-2">
                        <a
                          href={student.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          PDF Original
                        </a>
                        <a
                          href={student.pdfUrl}
                          download
                          className="inline-flex items-center gap-1 rounded-md bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-700"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Baixar
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Image Container */}
                  <div className="flex-1 overflow-auto p-4 text-center">
                    {activeImgUrl && !imgError ? (
                      <div className="relative inline-block">
                        {imgLoading && (
                          <div className="flex h-48 w-64 items-center justify-center rounded-xl bg-slate-200/70 text-xs font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                            Carregando folha manuscrita...
                          </div>
                        )}
                        <img
                          src={activeImgUrl}
                          alt={`Produção textual de ${student.nomeCompleto} — Página ${currentPage}`}
                          onLoad={() => setImgLoading(false)}
                          onError={() => {
                            setImgLoading(false);
                            setImgError(true);
                          }}
                          style={{
                            width: `${zoom}%`,
                            maxWidth: zoom <= 100 ? '100%' : 'none',
                            transform: `rotate(${rotation}deg)`,
                          }}
                          className={`mx-auto rounded-xl border border-slate-300 bg-white shadow-md transition-transform duration-200 dark:border-slate-700 ${
                            imgLoading ? 'hidden' : 'block'
                          }`}
                        />
                      </div>
                    ) : student.pdfUrl ? (
                      <div className="flex h-full min-h-[380px] flex-col items-center justify-center gap-3 p-4">
                        <AlertCircle className="h-8 w-8 text-amber-500" />
                        <p className="text-sm text-slate-600 dark:text-slate-300">
                          Exibindo documento PDF original:
                        </p>
                        <iframe
                          src={student.pdfUrl}
                          title={student.nomeCompleto}
                          className="h-[520px] w-full rounded-lg border border-slate-300 bg-white"
                        />
                      </div>
                    ) : null}
                  </div>
                </>
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                  <FileText className="mb-3 h-12 w-12 text-slate-400" />
                  <p className="text-base font-semibold text-slate-700 dark:text-slate-200">
                    {student.status === 'pendente_digitalizacao'
                      ? 'Produção ainda não digitalizada'
                      : 'Produção não entregue / estudante ausente na aplicação'}
                  </p>
                  <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                    {student.status === 'pendente_digitalizacao'
                      ? 'Esta turma possui a lista nominal cadastrada e aguarda o envio das folhas digitalizadas para análise.'
                      : 'Não consta arquivo digitalizado para este estudante na pasta da 5ª Sondagem.'}
                  </p>
                </div>
              )}
            </div>

            {/* Right: Pedagogical Analysis */}
            <div
              className={`min-h-0 flex-1 overflow-y-auto p-5 lg:col-span-5 ${
                mobileTab === 'analise' ? 'block' : 'hidden lg:block'
              }`}
            >
              {student.status === 'avaliado' ? (
                <div className="space-y-5">
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Avaliação Formativa (SEDUC-SP)
                        </p>
                        <p className="mt-0.5 text-base font-bold text-slate-900 dark:text-white">
                          Nível {student.nivel} — {student.conceitoNivel}
                        </p>
                      </div>
                      {student.pontuacaoRubrica !== null && (
                        <div className="text-right">
                          <span className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">
                            {student.pontuacaoRubrica}
                          </span>
                          <span className="text-xs text-slate-400">/100</span>
                        </div>
                      )}
                    </div>

                    {student.temaRelato && (
                      <div className="mt-2.5">
                        <span className="inline-flex items-center rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                          Tema do relato: {student.temaRelato}
                        </span>
                      </div>
                    )}

                    {student.trechoDestaque && (
                      <div className="mt-3 flex gap-2.5 rounded-lg border border-indigo-200/70 bg-indigo-50/60 p-3 dark:border-indigo-500/20 dark:bg-indigo-950/30">
                        <Quote className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
                        <p className="text-xs italic leading-relaxed text-slate-700 dark:text-slate-200">
                          “{student.trechoDestaque}”
                        </p>
                      </div>
                    )}
                  </div>

                  {student.analisePedagogica && (
                    <div>
                      <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
                        Leitura Pedagógica Acolhedora
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                        {student.analisePedagogica}
                      </p>
                    </div>
                  )}

                  {criteriosEntries.length > 0 && (
                    <div>
                      <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Critérios do Documento Orientador ({student.ano}º Ano)
                      </h3>
                      <div className="grid grid-cols-1 gap-1.5">
                        {criteriosEntries.map(([key, ok]) => (
                          <div
                            key={key}
                            className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                              ok
                                ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900 dark:border-emerald-500/20 dark:bg-emerald-950/30 dark:text-emerald-200'
                                : 'border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400'
                            }`}
                          >
                            {ok ? (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <Circle className="h-4 w-4 shrink-0 text-slate-400" />
                            )}
                            <span>{criteriosLabels[key] || key}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {student.solucoesSugeridas && student.solucoesSugeridas.length > 0 && (
                    <div>
                      <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Providências / Soluções Propostas pelo Estudante
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {student.solucoesSugeridas.map((sol) => (
                          <span
                            key={sol}
                            className="inline-flex items-center rounded-full bg-blue-500/10 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-500/20 dark:text-blue-300"
                          >
                            {sol}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-3.5 dark:border-emerald-500/20 dark:bg-emerald-950/20">
                      <h4 className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                        <Sparkles className="h-3.5 w-3.5" />
                        Pontos Fortes
                      </h4>
                      <ul className="mt-2 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                        {student.pontosFortes.map((p, i) => (
                          <li key={i} className="flex gap-1.5">
                            <span className="text-emerald-600">•</span>
                            <span>{p}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-3.5 dark:border-amber-500/20 dark:bg-amber-950/20">
                      <h4 className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
                        <Lightbulb className="h-3.5 w-3.5" />
                        Encaminhamento Leve
                      </h4>
                      <ul className="mt-2 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                        {student.sugestaoIntervencao.map((s, i) => (
                          <li key={i} className="flex gap-1.5">
                            <span className="text-amber-600">•</span>
                            <span>{s}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {student.transcricaoAproximada && (
                    <div>
                      <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Transcrição de Apoio à Leitura
                      </h3>
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed whitespace-pre-line text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
                        {student.transcricaoAproximada}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex h-full flex-col items-center justify-center text-center text-slate-500 dark:text-slate-400">
                  <p className="text-sm font-semibold">Sem texto digitalizado para exibição.</p>
                  <p className="mt-1 text-xs">
                    Utilize os botões acima para navegar para o próximo estudante.
                  </p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
