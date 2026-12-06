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

const STORAGE_KEY_4A = 'portfolio_2026_manual_4a_v1';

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
    const loadCloud4A = async () => {
      try {
        const { data, error } = await supabase
          .from('portfolio_producoes_2026')
          .select('id, nivel, analise_pedagogica')
          .eq('turma', '4A');
        if (error || !data || !active) return;
        const cloudEntries: Record<string, Manual4AEntry> = {};
        for (const row of data) {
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
      if (st.turma === '4A' && manual4A[st.id]) {
        const entry = manual4A[st.id];
        return {
          ...st,
          status: entry.nivel ? ('avaliado' as const) : st.status,
          nivel: entry.nivel,
          conceitoNivel: entry.nivel ? `Lançamento local (Nível ${entry.nivel})` : null,
          analisePedagogica: entry.obs || null,
        };
      }
      return st;
    });
  }, [manual4A]);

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
        status: nivel ? 'avaliado' : 'pendente_digitalizacao',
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
    supabase
      .from('portfolio_producoes_2026')
      .update({
        status: 'pendente_digitalizacao',
        nivel: null,
        conceito_nivel: null,
        analise_pedagogica: null,
        updated_at: new Date().toISOString(),
      })
      .eq('turma', '4A')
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
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100">
      {/* Institutional Hero Header */}
      <header className="no-print relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-br from-slate-900 via-indigo-950 to-emerald-950 text-white dark:border-slate-800">
        <div className="pointer-events-none absolute inset-0 opacity-20">
          <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-indigo-500 blur-3xl" />
          <div className="absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-emerald-500 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20 backdrop-blur-md">
                <GraduationCap className="h-6 w-6 text-emerald-300" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                  <span>{SCHOOL_INFO.nome}</span>
                  <span className="text-white/30">•</span>
                  <span className="text-indigo-200">{SCHOOL_INFO.diretoria}</span>
                </div>
                <h1 className="mt-1 text-xl font-extrabold tracking-tight text-white sm:text-2xl lg:text-3xl">
                  Portfólio de Produção Textual — Ciclo Intermediário
                </h1>
                <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                  {SCHOOL_INFO.avaliacao} • {SCHOOL_INFO.ciclo}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 self-start md:self-center">
              <button
                onClick={() => exportStudentsToCsv(mergedStudents)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-bold text-white ring-1 ring-white/20 backdrop-blur-sm transition hover:bg-white/20"
              >
                <Download className="h-3.5 w-3.5 text-emerald-300" />
                Exportar CSV
              </button>
              <button
                onClick={() => setDarkMode((d) => !d)}
                aria-label="Alternar tema claro/escuro"
                className="inline-flex items-center justify-center rounded-xl bg-white/10 p-2 text-white ring-1 ring-white/20 backdrop-blur-sm transition hover:bg-white/20"
              >
                {darkMode ? (
                  <Sun className="h-4 w-4 text-amber-300" />
                ) : (
                  <Moon className="h-4 w-4 text-indigo-200" />
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Sticky Navigation Bar */}
      <nav className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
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
                      ? 'text-indigo-700 dark:text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="mainNavPill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-indigo-50 ring-1 ring-indigo-200 dark:bg-indigo-500/20 dark:ring-indigo-500/40"
                    />
                  )}
                  <item.icon className="relative z-10 h-4 w-4" />
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="hidden items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 lg:flex">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
            128 estudantes • 79 produções digitalizadas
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

      {/* Footer */}
      <footer className="no-print mt-10 border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <div className="mx-auto max-w-7xl px-4">
          <p className="font-semibold text-slate-700 dark:text-slate-300">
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
