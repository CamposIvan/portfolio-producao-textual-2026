import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  LayoutGrid,
  TableProperties,
  FileText,
  Eye,
  CheckCircle2,
  Clock,
  UserX,
  Download,
  Edit3,
  RotateCcw,
} from 'lucide-react';
import type { NivelProducao, StudentRecord, TurmaCodigo } from '../types/portfolio';
import { NIVEIS_INFO, TURMAS_META } from '../data/orientadorData';
import { exportStudentsToCsv } from '../utils/exportCsv';

interface ClassesViewProps {
  students: StudentRecord[];
  activeTurma: TurmaCodigo;
  onChangeTurma: (turma: TurmaCodigo) => void;
  onOpenStudentModal: (student: StudentRecord, filteredList: StudentRecord[]) => void;
  onUpdateManual4A?: (
    studentId: string,
    nivel: NivelProducao | null,
    obs: string
  ) => void;
  onResetManual4A?: () => void;
}

type LevelFilter = 'todos' | '5' | '4' | '3' | '2' | '1' | 'sem_entrega';
type SortMode = 'nome' | 'maior_nivel' | 'menor_nivel';
type DisplayMode = 'cards' | 'mapa';

export const ClassesView: React.FC<ClassesViewProps> = ({
  students,
  activeTurma,
  onChangeTurma,
  onOpenStudentModal,
  onUpdateManual4A,
  onResetManual4A,
}) => {
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('todos');
  const [sortMode, setSortMode] = useState<SortMode>('nome');
  const [displayMode, setDisplayMode] = useState<DisplayMode>('cards');
  const [quickEdit4A, setQuickEdit4A] = useState<boolean>(false);

  const turmaMeta = TURMAS_META.find((t) => t.codigo === activeTurma)!;
  const turmaStudents = useMemo(
    () => students.filter((s) => s.turma === activeTurma),
    [students, activeTurma]
  );

  const turmaStats = useMemo(() => {
    const evalList = turmaStudents.filter((s) => s.nivel !== null);
    const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    evalList.forEach((s) => {
      if (s.nivel) counts[s.nivel] = (counts[s.nivel] || 0) + 1;
    });
    const n45 = (counts[5] || 0) + (counts[4] || 0);
    const pctN45 = evalList.length ? Math.round((n45 / evalList.length) * 100) : 0;
    return {
      total: turmaStudents.length,
      avaliados: evalList.length,
      semEntrega: turmaStudents.length - evalList.length,
      counts,
      pctN45,
    };
  }, [turmaStudents]);

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = turmaStudents.filter((st) => {
      if (q && !st.nomeCompleto.toLowerCase().includes(q)) return false;
      if (levelFilter === 'sem_entrega') return st.nivel === null;
      if (levelFilter !== 'todos') return st.nivel === Number(levelFilter);
      return true;
    });

    list = [...list].sort((a, b) => {
      if (sortMode === 'maior_nivel') {
        const diff = (b.nivel ?? -1) - (a.nivel ?? -1);
        return diff !== 0 ? diff : a.nomeCompleto.localeCompare(b.nomeCompleto, 'pt-BR');
      }
      if (sortMode === 'menor_nivel') {
        const diff = (a.nivel ?? 99) - (b.nivel ?? 99);
        return diff !== 0 ? diff : a.nomeCompleto.localeCompare(b.nomeCompleto, 'pt-BR');
      }
      return a.nomeCompleto.localeCompare(b.nomeCompleto, 'pt-BR');
    });

    return list;
  }, [turmaStudents, search, levelFilter, sortMode]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.25 }}
      className="space-y-5"
    >
      {/* Class Switcher Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="editorial-card flex flex-wrap gap-2 rounded-2xl border p-1.5 shadow-sm">
          {TURMAS_META.map((t) => {
            const isActive = t.codigo === activeTurma;
            return (
              <button
                key={t.codigo}
                onClick={() => {
                  onChangeTurma(t.codigo);
                  setLevelFilter('todos');
                }}
                className={`relative rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                  isActive
                    ? 'text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="turmaActivePill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl shadow-sm"
                    style={{ backgroundColor: t.corPrimaria }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  {t.nome}
                  <span className="rounded-full bg-black/15 px-1.5 py-0.5 text-[10px]">
                    {t.totalLista}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <button
          onClick={() =>
            exportStudentsToCsv(
              turmaStudents,
              `mapa-classe-${turmaMeta.codigo.toLowerCase()}-2026.csv`
            )
          }
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Download className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          Exportar Mapa {turmaMeta.nome} (CSV)
        </button>
      </div>

      {/* Class Summary Banner */}
      <AnimatePresence mode="wait">
        <motion.div
          key={turmaMeta.codigo}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="rounded-lg px-2.5 py-1 text-xs font-extrabold text-white"
                  style={{ backgroundColor: turmaMeta.corPrimaria }}
                >
                  {turmaMeta.nome}
                </span>
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                  {turmaMeta.professora}
                </span>
                <span className="text-slate-300 dark:text-slate-700">•</span>
                <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  {turmaMeta.genero}
                </span>
              </div>
              <h3 className="mt-2 text-lg font-extrabold text-slate-900 dark:text-white">
                Proposta: {turmaMeta.propostaTitulo}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
                {turmaMeta.propostaResumo}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap gap-3">
              <div className="rounded-xl bg-slate-50 px-4 py-2.5 text-center dark:bg-slate-800/60">
                <p className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                  Na Lista
                </p>
                <p className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {turmaStats.total}
                </p>
              </div>
              <div className="rounded-xl bg-emerald-50 px-4 py-2.5 text-center dark:bg-emerald-950/40">
                <p className="text-[11px] font-semibold uppercase text-emerald-700 dark:text-emerald-300">
                  Avaliados
                </p>
                <p className="text-xl font-extrabold text-emerald-700 dark:text-emerald-300">
                  {turmaStats.avaliados}
                </p>
              </div>
              <div className="rounded-xl bg-sky-50 px-4 py-2.5 text-center dark:bg-sky-950/40">
                <p className="text-[11px] font-semibold uppercase text-sky-700 dark:text-sky-300">
                  N4 + N5
                </p>
                <p className="text-xl font-extrabold text-sky-700 dark:text-sky-300">
                  {turmaStats.avaliados > 0 ? `${turmaStats.pctN45}%` : '—'}
                </p>
              </div>
            </div>
          </div>

          {/* Segmented Distribution Bar */}
          {turmaStats.avaliados > 0 && (
            <div className="mt-4">
              <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                {NIVEIS_INFO.map((n) => {
                  const count = turmaStats.counts[n.nivel] || 0;
                  const pct = (count / turmaStats.avaliados) * 100;
                  if (pct === 0) return null;
                  return (
                    <div
                      key={n.nivel}
                      style={{ width: `${pct}%`, backgroundColor: n.corHex }}
                      title={`${n.titulo}: ${count} alunos (${Math.round(pct)}%)`}
                    />
                  );
                })}
              </div>
              <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-600 dark:text-slate-300">
                {NIVEIS_INFO.map((n) => {
                  const count = turmaStats.counts[n.nivel] || 0;
                  if (count === 0) return null;
                  return (
                    <span key={n.nivel} className="inline-flex items-center gap-1.5">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: n.corHex }}
                      />
                      <strong>{n.titulo}:</strong> {count}
                    </span>
                  );
                })}
                {turmaStats.semEntrega > 0 && (
                  <span className="inline-flex items-center gap-1.5 text-slate-400">
                    • Sem arquivo na pasta: {turmaStats.semEntrega}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Optional Quick Entry for Absent 4ºA Students */}
          {activeTurma === '4A' && turmaStats.semEntrega > 0 && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 dark:border-emerald-500/25 dark:bg-emerald-950/30">
              <div className="text-xs text-emerald-900 dark:text-emerald-200">
                <strong>4º Ano A — Relatos Pessoais digitalizados:</strong> {turmaStats.avaliados} produções
                analisadas e disponíveis para leitura. Caso deseje registrar observações para os{' '}
                {turmaStats.semEntrega} estudantes sem folha entregue nesta aplicação, ative o{' '}
                <strong>Modo de Lançamento Rápido</strong>.
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setQuickEdit4A((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    quickEdit4A
                      ? 'bg-emerald-700 text-white'
                      : 'bg-white text-emerald-800 shadow-sm ring-1 ring-emerald-300 hover:bg-emerald-100 dark:bg-slate-800 dark:text-emerald-300 dark:ring-emerald-700'
                  }`}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  {quickEdit4A ? 'Concluir Lançamento' : 'Lançamento Rápido'}
                </button>
                {onResetManual4A && (
                  <button
                    onClick={onResetManual4A}
                    className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700"
                    title="Limpar lançamentos locais de estudantes sem foto do 4º Ano A"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Limpar
                  </button>
                )}
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Toolbar: Search, Level Filter, Sort, View Switch */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar estudante pelo nome..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Level pills */}
          <div className="flex flex-wrap gap-1">
            {(
              [
                ['todos', 'Todos'],
                ['5', 'N5'],
                ['4', 'N4'],
                ['3', 'N3'],
                ['2', 'N2'],
                ['1', 'N1'],
                ['sem_entrega', 'Sem entrega'],
              ] as [LevelFilter, string][]
            ).map(([val, lbl]) => (
              <button
                key={val}
                onClick={() => setLevelFilter(val)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                  levelFilter === val
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <select
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="nome">Ordem Alfabética</option>
            <option value="maior_nivel">Maior Nível Primeiro</option>
            <option value="menor_nivel">Menor Nível Primeiro</option>
          </select>

          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800">
            <button
              onClick={() => setDisplayMode('cards')}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                displayMode === 'cards'
                  ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-700 dark:text-white'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
              title="Galeria de Portfólio"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Cards</span>
            </button>
            <button
              onClick={() => setDisplayMode('mapa')}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                displayMode === 'mapa'
                  ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-700 dark:text-white'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
              title="Mapa Classe Oficial"
            >
              <TableProperties className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Mapa Classe</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Edit Table for 4A when toggled */}
      {activeTurma === '4A' && quickEdit4A && onUpdateManual4A ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">Estudante</th>
                  <th className="px-4 py-3">Nível Atribuído</th>
                  <th className="px-4 py-3">Observação Pedagógica</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredStudents.map((st, idx) => (
                  <tr key={st.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-2.5 text-slate-400">{idx + 1}</td>
                    <td className="px-4 py-2.5 font-semibold text-slate-900 dark:text-white">
                      {st.nomeCompleto}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex flex-wrap gap-1">
                        {([1, 2, 3, 4, 5] as NivelProducao[]).map((n) => (
                          <button
                            key={n}
                            onClick={() =>
                              onUpdateManual4A(
                                st.id,
                                st.nivel === n ? null : n,
                                st.analisePedagogica || ''
                              )
                            }
                            className={`rounded-md px-2.5 py-1 text-xs font-bold transition ${
                              st.nivel === n
                                ? 'bg-emerald-600 text-white shadow-sm'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                            }`}
                          >
                            N{n}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-2.5">
                      <input
                        type="text"
                        defaultValue={st.analisePedagogica || ''}
                        onBlur={(e) =>
                          onUpdateManual4A(st.id, st.nivel, e.target.value)
                        }
                        placeholder="Registro breve sobre o relato pessoal..."
                        className="w-full min-w-[240px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : displayMode === 'cards' ? (
        /* Cards Grid */
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredStudents.map((st, idx) => {
            const nivelInfo = NIVEIS_INFO.find((n) => n.nivel === st.nivel);
            const criteriosEntries = st.criteriosAtendidos
              ? Object.values(st.criteriosAtendidos)
              : [];
            const criteriosCount = criteriosEntries.filter(Boolean).length;

            return (
              <motion.div
                key={st.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(idx * 0.02, 0.3) }}
                onClick={() => onOpenStudentModal(st, filteredStudents)}
                className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/60"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[11px] font-bold text-slate-400">
                      #{String(idx + 1).padStart(2, '0')} • {st.turmaNome}
                    </span>
                    {nivelInfo ? (
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${nivelInfo.bgClass} ${nivelInfo.textClass} ${nivelInfo.borderClass}`}
                      >
                        {nivelInfo.titulo}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                        {st.status === 'pendente_digitalizacao' ? (
                          <>
                            <Clock className="h-3 w-3" /> Pendente
                          </>
                        ) : (
                          <>
                            <UserX className="h-3 w-3" /> Ausente
                          </>
                        )}
                      </span>
                    )}
                  </div>

                  <h4 className="mt-1.5 text-sm font-extrabold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                    {st.nomeCompleto}
                  </h4>

                  {st.status === 'avaliado' || st.nivel !== null ? (
                    <>
                      {st.trechoDestaque && (
                        <p className="mt-2 line-clamp-2 rounded-lg bg-slate-50 px-3 py-2 text-xs italic text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
                          “{st.trechoDestaque}”
                        </p>
                      )}
                      {st.analisePedagogica && (
                        <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          {st.analisePedagogica}
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
                      {st.status === 'pendente_digitalizacao'
                        ? 'Aguardando envio/digitalização da folha de Relato Pessoal.'
                        : 'Não consta produção entregue para esta sondagem.'}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                  {st.pdfUrl || st.imageUrls.length > 0 ? (
                    <span className="inline-flex items-center gap-1.5 font-semibold text-indigo-600 dark:text-indigo-400">
                      <Eye className="h-3.5 w-3.5" />
                      Ver manuscrito ({st.paginas || st.imageUrls.length} pág.)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-slate-400">
                      <FileText className="h-3.5 w-3.5" /> Sem arquivo
                    </span>
                  )}

                  {criteriosEntries.length > 0 && (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {criteriosCount}/{criteriosEntries.length} critérios
                    </span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        /* Mapa Classe Table View */
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">Estudante</th>
                  <th className="px-4 py-3">Nível</th>
                  <th className="px-4 py-3">Critérios</th>
                  <th className="px-4 py-3">Síntese Pedagógica</th>
                  <th className="px-4 py-3 text-right">Portfólio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredStudents.map((st, idx) => {
                  const nivelInfo = NIVEIS_INFO.find((n) => n.nivel === st.nivel);
                  const criteriosEntries = st.criteriosAtendidos
                    ? Object.values(st.criteriosAtendidos)
                    : [];
                  const criteriosCount = criteriosEntries.filter(Boolean).length;
                  return (
                    <tr
                      key={st.id}
                      onClick={() => onOpenStudentModal(st, filteredStudents)}
                      className="cursor-pointer transition hover:bg-indigo-50/40 dark:hover:bg-slate-800/50"
                    >
                      <td className="px-4 py-3 font-medium text-slate-400">{idx + 1}</td>
                      <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                        {st.nomeCompleto}
                      </td>
                      <td className="px-4 py-3">
                        {nivelInfo ? (
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${nivelInfo.bgClass} ${nivelInfo.textClass} ${nivelInfo.borderClass}`}
                          >
                            {nivelInfo.titulo}
                          </span>
                        ) : (
                          <span className="text-slate-400">
                            {st.status === 'pendente_digitalizacao' ? 'Pendente' : 'Ausente'}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {criteriosEntries.length > 0
                          ? `${criteriosCount}/${criteriosEntries.length}`
                          : '—'}
                      </td>
                      <td className="max-w-md truncate px-4 py-3 text-slate-600 dark:text-slate-300">
                        {st.analisePedagogica || 'Sem registro digitalizado'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {st.pdfUrl || st.imageUrls.length > 0 ? (
                          <span className="inline-flex items-center gap-1 font-bold text-indigo-600 dark:text-indigo-400">
                            <Eye className="h-3.5 w-3.5" /> Abrir
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {filteredStudents.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
          Nenhum estudante encontrado com os filtros aplicados.
        </div>
      )}
    </motion.div>
  );
};
