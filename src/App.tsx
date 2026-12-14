import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  BookOpen,
  Compass,
  FolderOpen,
  GraduationCap,
  Moon,
  Sun,
  Download,
  Award,
} from 'lucide-react';
import { STUDENTS_DATA } from './data/studentsData';
import { SCHOOL_INFO } from './data/orientadorData';
import { supabase } from './lib/supabase';
import type { NivelProducao, StudentRecord, TurmaCodigo } from './types/portfolio';
import { DashboardView } from './components/DashboardView';
import { ClassesView } from './components/ClassesView';
import { OrientadorView } from './components/OrientadorView';
import { Transition2027View } from './components/Transition2027View';
import { PdfViewerModal } from './components/PdfViewerModal';
import { exportStudentsToCsv } from './utils/exportCsv';

type MainTab = 'dashboard' | 'turmas' | 'orientador' | 'transicao';

const STORAGE_KEY_4A = 'portfolio_2026_manual_4a_v2';

interface Manual4AEntry {
  nivel: NivelProducao | null;
  obs: string;
}

export function App() {
  const [activeTab, setActiveTab] = useState<MainTab>('dashboard');
  const [activeTurma, setActiveTurma] = useState<TurmaCodigo>('3A');
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [modalState, setModalState] = useState<{
    student: StudentRecord;
    list: StudentRecord[];
  } | null>(null);

  const [manual4A, setManual4A] = useState<Record<string, Manual4AEntry>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_4A);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_4A, JSON.stringify(manual4A));
    } catch {
      // ignore storage quota errors
    }
  }, [manual4A]);

  useEffect(() => {
    let active = true;
    const digitalizedIds = new Set(
      STUDENTS_DATA.filter((s) => s.turma === '4A' && s.imageUrls.length > 0).map((s) => s.id)
    );
    const loadCloud4A = async () => {
      try {
        const { data, error } = await supabase
          .from('portfolio_producoes_2026')
          .select('id, nivel, analise_pedagogica')
          .eq('turma', '4A');
        if (error || !data || !active) return;
        const cloudEntries: Record<string, Manual4AEntry> = {};
        for (const row of data) {
          if (digitalizedIds.has(row.id)) continue;
          if (row.nivel !== null || row.analise_pedagogica) {
            cloudEntries[row.id] = {
              nivel: row.nivel as NivelProducao | null,
              obs: row.analise_pedagogica || '',
            };
          }
        }
        if (Object.keys(cloudEntries).length > 0) {
          setManual4A((prev) => ({ ...cloudEntries, ...prev }));
        }
      } catch {
        // offline fallback uses localStorage
      }
    };
    loadCloud4A();
    return () => {
      active = false;
    };
  }, []);

  const mergedStudents = useMemo(() => {
    return STUDENTS_DATA.map((st) => {
      if (st.turma === '4A' && st.imageUrls.length === 0 && manual4A[st.id]) {
        const entry = manual4A[st.id];
        return {
          ...st,
          status: entry.nivel ? ('avaliado' as const) : st.status,
          nivel: entry.nivel,
          conceitoNivel: entry.nivel ? `Lançamento online (Nível ${entry.nivel})` : null,
          analisePedagogica: entry.obs || null,
        };
      }
      return st;
    });
  }, [manual4A]);

  const totalDigitalizadas = useMemo(
    () => mergedStudents.filter((s) => s.status === 'avaliado').length,
    [mergedStudents]
  );

  const handleUpdateManual4A = (
    studentId: string,
    nivel: NivelProducao | null,
    obs: string
  ) => {
    setManual4A((prev) => ({
      ...prev,
      [studentId]: { nivel, obs },
    }));
    supabase
      .from('portfolio_producoes_2026')
      .update({
        status: nivel ? 'avaliado' : 'ausente',
        nivel,
        conceito_nivel: nivel ? `Lançamento online (Nível ${nivel})` : null,
        analise_pedagogica: obs || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', studentId)
      .then(() => {});
  };

  const handleResetManual4A = () => {
    setManual4A({});
    const nonDigitalizedIds = STUDENTS_DATA.filter(
      (s) => s.turma === '4A' && s.imageUrls.length === 0
    ).map((s) => s.id);
    if (nonDigitalizedIds.length === 0) return;
    supabase
      .from('portfolio_producoes_2026')
      .update({
        status: 'ausente',
        nivel: null,
        conceito_nivel: null,
        analise_pedagogica: null,
        updated_at: new Date().toISOString(),
      })
      .in('id', nonDigitalizedIds)
      .then(() => {});
  };

  const handleOpenModalFromTurma = (student: StudentRecord, list: StudentRecord[]) => {
    setModalState({ student, list });
  };

  const handleOpenSingleStudent = (student: StudentRecord) => {
    const classList = mergedStudents.filter((s) => s.turma === student.turma);
    setModalState({ student, list: classList });
  };

  const currentModalIndex = modalState
    ? modalState.list.findIndex((s) => s.id === modalState.student.id)
    : -1;

  const navItems: { id: MainTab; label: string; icon: React.ElementType }[] = [
    { id: 'dashboard', label: 'Painel & Gráficos', icon: BarChart3 },
    { id: 'turmas', label: 'Turmas & Portfólios', icon: FolderOpen },
    { id: 'orientador', label: 'Doc. Orientador', icon: BookOpen },
    { id: 'transicao', label: 'Síntese 2027', icon: Compass },
  ];

  return (
    <div className="min-h-screen bg-[#f5f0e6] text-[#172a34] transition-colors duration-300 dark:bg-[#0b1622] dark:text-slate-100">
      {/* Paper-Cut Editorial Hero Header */}
      <header className="no-print relative overflow-hidden border-b border-[#dfd5be] bg-gradient-to-b from-[#efe3cb] via-[#f7ecda] to-[#f5f0e6] dark:border-amber-500/15 dark:from-[#08101a] dark:via-[#0f2033] dark:to-[#0b1622]">
        {/* Decorative Paper-Cut Horizon & Layered Hills */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-16 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-[#f3cd7a]/45 blur-2xl dark:bg-[#f6bd60]/20" />
          <svg
            viewBox="0 0 1440 220"
            preserveAspectRatio="none"
            className="absolute bottom-0 left-0 h-28 w-full opacity-55 dark:opacity-35 sm:h-36"
          >
            <path
              d="M0,160 C240,80 420,190 720,125 C1010,65 1230,155 1440,105 L1440,220 L0,220 Z"
              className="fill-[#d8c39d] dark:fill-[#162d44]"
            />
            <path
              d="M0,185 C310,120 560,205 880,150 C1140,105 1300,175 1440,145 L1440,220 L0,220 Z"
              className="fill-[#4e8975]/25 dark:fill-[#f6bd60]/15"
            />
            <path
              d="M0,202 C360,165 760,215 1120,178 C1280,162 1380,188 1440,175 L1440,220 L0,220 Z"
              className="fill-[#184e59]/15 dark:fill-[#0b1622]"
            />
          </svg>
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#184e59] text-[#f9ebd2] shadow-sm ring-1 ring-[#184e59]/20 dark:bg-[#f6bd60] dark:text-[#0b1622] dark:ring-amber-300/30">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#184e59] dark:text-[#f6bd60]">
                  <span>{SCHOOL_INFO.nome}</span>
                  <span className="opacity-40">•</span>
                  <span className="text-[#4e8975] dark:text-amber-200/80">
                    {SCHOOL_INFO.diretoria}
                  </span>
                </div>
                <h1 className="font-editorial mt-1 text-3xl leading-tight tracking-tight text-[#122630] dark:text-[#fff9ee] sm:text-4xl">
                  Portfólio de Produção Textual — Anos Iniciais — 3º, 4º e 5º Anos
                </h1>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-xs font-medium text-[#4c616c] dark:text-slate-300 sm:text-sm">
                  <span>{SCHOOL_INFO.avaliacao}</span>
                  <span className="opacity-40">•</span>
                  <span>Ler • Escrever • Crescer</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 self-start md:self-center">
              <button
                onClick={() => exportStudentsToCsv(mergedStudents)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#d6c9ae] bg-[#fffdf8]/90 px-3.5 py-2 text-xs font-bold text-[#184e59] shadow-sm backdrop-blur-sm transition hover:bg-white dark:border-amber-500/25 dark:bg-[#122334]/90 dark:text-[#f6bd60] dark:hover:bg-[#182e44]"
              >
                <Download className="h-3.5 w-3.5" />
                Exportar CSV
              </button>
              <button
                onClick={() => setDarkMode((d) => !d)}
                aria-label="Alternar tema claro/escuro"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#d6c9ae] bg-[#fffdf8]/90 px-3 py-2 text-xs font-bold text-[#184e59] shadow-sm backdrop-blur-sm transition hover:bg-white dark:border-amber-500/25 dark:bg-[#122334]/90 dark:text-[#f6bd60] dark:hover:bg-[#182e44]"
              >
                {darkMode ? (
                  <>
                    <Sun className="h-4 w-4 text-[#f6bd60]" />
                    <span className="hidden sm:inline">Modo Claro</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-4 w-4 text-[#184e59]" />
                    <span className="hidden sm:inline">Modo Escuro</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Sticky Navigation Bar */}
      <nav className="no-print sticky top-0 z-30 border-b border-[#e4dac4] bg-[#fffdf8]/88 backdrop-blur-md dark:border-amber-500/15 dark:bg-[#0e1c2b]/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 overflow-x-auto px-4 py-2.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-1.5">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                    active
                      ? 'text-[#fffdf8] dark:text-[#0b1622]'
                      : 'text-[#4c616c] hover:bg-[#efe8d8] hover:text-[#172a34] dark:text-slate-300 dark:hover:bg-[#182e44] dark:hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="mainNavPill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-[#184e59] shadow-sm dark:bg-[#f6bd60]"
                    />
                  )}
                  <item.icon className="relative z-10 h-4 w-4" />
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="hidden items-center gap-2 text-xs font-semibold text-[#4c616c] dark:text-slate-300 lg:flex">
            <span className="inline-block h-2 w-2 rounded-full bg-[#4e8975] dark:bg-[#f6bd60]" />
            {mergedStudents.length} estudantes • {totalDigitalizadas} produções avaliadas
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <DashboardView
              key="dashboard"
              students={mergedStudents}
              darkMode={darkMode}
              onSelectStudent={handleOpenSingleStudent}
              onNavigateClass={(turma) => {
                setActiveTurma(turma);
                setActiveTab('turmas');
              }}
            />
          )}

          {activeTab === 'turmas' && (
            <ClassesView
              key="turmas"
              students={mergedStudents}
              activeTurma={activeTurma}
              onChangeTurma={setActiveTurma}
              onOpenStudentModal={handleOpenModalFromTurma}
              onUpdateManual4A={handleUpdateManual4A}
              onResetManual4A={handleResetManual4A}
            />
          )}

          {activeTab === 'orientador' && <OrientadorView key="orientador" />}

          {activeTab === 'transicao' && (
            <Transition2027View
              key="transicao"
              students={mergedStudents}
              onSelectStudent={handleOpenSingleStudent}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Editorial Footer */}
      <footer className="no-print mt-10 border-t border-[#e4dac4] bg-[#fffdf8]/80 py-6 text-center text-xs text-[#4c616c] dark:border-amber-500/15 dark:bg-[#0e1c2b] dark:text-slate-400">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full border border-[#dfd5be] bg-[#f5f0e6] px-4 py-1.5 text-xs font-semibold text-[#184e59] dark:border-amber-500/25 dark:bg-[#122334] dark:text-[#f6bd60]">
            <Award className="h-3.5 w-3.5" />
            <span>Avaliação formativa e acolhedora • Cada voz estudantil importa</span>
          </div>
          <p className="font-semibold text-[#172a34] dark:text-slate-200">
            {SCHOOL_INFO.nome} — {SCHOOL_INFO.coordenacao}
          </p>
          <p className="mt-1">
            Portfólio Pedagógico da 5ª Sondagem Final (2026) • Referencial: Documento Orientador
            SEDUC-SP / SUPED-COAIN
          </p>
        </div>
      </footer>

      {/* Modal Viewer */}
      {modalState && (
        <PdfViewerModal
          student={modalState.student}
          onClose={() => setModalState(null)}
          hasPrev={currentModalIndex > 0}
          hasNext={currentModalIndex >= 0 && currentModalIndex < modalState.list.length - 1}
          onPrev={() => {
            if (currentModalIndex > 0) {
              setModalState({
                ...modalState,
                student: modalState.list[currentModalIndex - 1],
              });
            }
          }}
          onNext={() => {
            if (currentModalIndex < modalState.list.length - 1) {
              setModalState({
                ...modalState,
                student: modalState.list[currentModalIndex + 1],
              });
            }
          }}
          currentIndex={currentModalIndex}
          totalFiltered={modalState.list.length}
        />
      )}
    </div>
  );
}

export default App;
