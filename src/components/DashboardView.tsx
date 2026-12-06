import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
} from 'recharts';
import {
  Users,
  FileCheck2,
  Award,
  TrendingUp,
  Quote,
  ArrowUpRight,
  Sparkles,
  ShieldCheck,
  BookOpen,
} from 'lucide-react';
import type { StudentRecord, TurmaCodigo } from '../types/portfolio';
import {
  CRITERIOS_3ANO_LABELS,
  CRITERIOS_5ANO_LABELS,
  NIVEIS_INFO,
  TURMAS_META,
} from '../data/orientadorData';

interface DashboardViewProps {
  students: StudentRecord[];
  onSelectStudent: (student: StudentRecord) => void;
  onNavigateClass: (turma: TurmaCodigo) => void;
}

const LEVEL_COLORS: Record<number, string> = {
  5: '#059669',
  4: '#0284c7',
  3: '#d97706',
  2: '#ea580c',
  1: '#dc2626',
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  students,
  onSelectStudent,
  onNavigateClass,
}) => {
  const [radarMode, setRadarMode] = useState<'5ano' | '3ano'>('5ano');

  const evaluated = useMemo(
    () => students.filter((s) => s.status === 'avaliado' && s.nivel !== null),
    [students]
  );

  const kpis = useMemo(() => {
    const totalAlunos = students.length;
    const totalAvaliados = evaluated.length;
    const n45 = evaluated.filter((s) => (s.nivel ?? 0) >= 4).length;
    const pctN45 = totalAvaliados ? Math.round((n45 / totalAvaliados) * 100) : 0;
    const avgLevel = totalAvaliados
      ? (evaluated.reduce((acc, s) => acc + (s.nivel ?? 0), 0) / totalAvaliados).toFixed(2)
      : '0.00';
    const avgScore = totalAvaliados
      ? Math.round(
          evaluated.reduce((acc, s) => acc + (s.pontuacaoRubrica ?? 0), 0) / totalAvaliados
        )
      : 0;
    return { totalAlunos, totalAvaliados, n45, pctN45, avgLevel, avgScore };
  }, [students, evaluated]);

  // Chart 1: Level Distribution
  const levelDistData = useMemo(() => {
    return [5, 4, 3, 2, 1].map((lvl) => {
      const count = evaluated.filter((s) => s.nivel === lvl).length;
      const pct = evaluated.length ? Math.round((count / evaluated.length) * 100) : 0;
      const info = NIVEIS_INFO.find((n) => n.nivel === lvl)!;
      return {
        name: `Nível ${lvl}`,
        shortName: `N${lvl}`,
        subtitulo: info.subtitulo,
        quantidade: count,
        percentual: pct,
        color: LEVEL_COLORS[lvl],
      };
    });
  }, [evaluated]);

  // Chart 2: Comparison across evaluated classes (3A, 5A, 5B)
  const classComparisonData = useMemo(() => {
    const codes: TurmaCodigo[] = ['3A', '5A', '5B'];
    return codes.map((code) => {
      const meta = TURMAS_META.find((t) => t.codigo === code)!;
      const turmaEval = evaluated.filter((s) => s.turma === code);
      const total = turmaEval.length || 1;
      const n5 = turmaEval.filter((s) => s.nivel === 5).length;
      const n4 = turmaEval.filter((s) => s.nivel === 4).length;
      const n3 = turmaEval.filter((s) => s.nivel === 3).length;
      const n2 = turmaEval.filter((s) => s.nivel === 2).length;
      const n1 = turmaEval.filter((s) => s.nivel === 1).length;
      const consolidadoPct = Math.round(((n5 + n4) / total) * 100);
      return {
        turma: meta.nome,
        codigo: code,
        professora: meta.professora,
        'Nível 5': n5,
        'Nível 4': n4,
        'Nível 3': n3,
        'Nível 2': n2,
        'Nível 1': n1,
        avaliados: turmaEval.length,
        consolidadoPct,
      };
    });
  }, [evaluated]);

  // Chart 3: Competency Radar
  const radarData = useMemo(() => {
    if (radarMode === '3ano') {
      const group = evaluated.filter((s) => s.ano === 3 && s.criteriosAtendidos);
      const total = group.length || 1;
      return Object.entries(CRITERIOS_3ANO_LABELS).map(([key, label]) => {
        const count = group.filter(
          (s) => (s.criteriosAtendidos as unknown as Record<string, boolean>)?.[key]
        ).length;
        return {
          criterio: label.replace(/^\d+\.\s*/, '').slice(0, 26),
          fullLabel: label,
          percentual: Math.round((count / total) * 100),
          alunos: count,
        };
      });
    } else {
      const group = evaluated.filter((s) => s.ano === 5 && s.criteriosAtendidos);
      const total = group.length || 1;
      return Object.entries(CRITERIOS_5ANO_LABELS).map(([key, label]) => {
        const count = group.filter(
          (s) => (s.criteriosAtendidos as unknown as Record<string, boolean>)?.[key]
        ).length;
        return {
          criterio: label.replace(/^\d+\.\s*/, '').slice(0, 26),
          fullLabel: label,
          percentual: Math.round((count / total) * 100),
          alunos: count,
        };
      });
    }
  }, [evaluated, radarMode]);

  // Chart 4A: Citizen solutions (5th grade)
  const solutionsData = useMemo(() => {
    const counts: Record<string, number> = {};
    evaluated
      .filter((s) => s.ano === 5)
      .forEach((s) => {
        (s.solucoesSugeridas || []).forEach((sol) => {
          counts[sol] = (counts[sol] || 0) + 1;
        });
      });
    return Object.entries(counts)
      .map(([name, total]) => ({ name, total }))
      .sort((a, b) => b.total - a.total);
  }, [evaluated]);

  // Chart 4B: 3rd grade episodes mastery
  const episodes3Data = useMemo(() => {
    const group = evaluated.filter((s) => s.ano === 3 && s.criteriosAtendidos);
    return Object.entries(CRITERIOS_3ANO_LABELS).map(([key, label]) => {
      const total = group.filter(
        (s) => (s.criteriosAtendidos as unknown as Record<string, boolean>)?.[key]
      ).length;
      return {
        name: label.replace(/^\d+\.\s*/, ''),
        total,
        pct: group.length ? Math.round((total / group.length) * 100) : 0,
      };
    });
  }, [evaluated]);

  // Curated highlights from real student voices (mix of 3A, 5A, 5B)
  const featuredVoices = useMemo(() => {
    const pick = (turma: TurmaCodigo, limit: number) =>
      evaluated
        .filter((s) => s.turma === turma && s.trechoDestaque && s.trechoDestaque.length > 22)
        .sort((a, b) => (b.pontuacaoRubrica ?? 0) - (a.pontuacaoRubrica ?? 0))
        .slice(0, limit);
    return [...pick('3A', 2), ...pick('5A', 2), ...pick('5B', 2)];
  }, [evaluated]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: 'Estudantes no Ciclo',
            value: kpis.totalAlunos,
            sub: '4 turmas (3ºA, 4ºA, 5ºA, 5ºB)',
            icon: Users,
            accent: 'from-indigo-500 to-blue-600',
          },
          {
            label: 'Produções Analisadas',
            value: kpis.totalAvaliados,
            sub: '3ºA (30) • 5ºA (23) • 5ºB (26)',
            icon: FileCheck2,
            accent: 'from-emerald-500 to-teal-600',
          },
          {
            label: 'Níveis Consolidados (N4 + N5)',
            value: `${kpis.pctN45}%`,
            sub: `${kpis.n45} de ${kpis.totalAvaliados} textos analisados`,
            icon: Award,
            accent: 'from-sky-500 to-cyan-600',
          },
          {
            label: 'Média Geral (Escala 1–5)',
            value: kpis.avgLevel,
            sub: `Índice médio formativo: ${kpis.avgScore}/100`,
            icon: TrendingUp,
            accent: 'from-violet-500 to-purple-600',
          },
        ].map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {card.label}
                </p>
                <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {card.value}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{card.sub}</p>
              </div>
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${card.accent} text-white shadow-sm`}
              >
                <card.icon className="h-5 w-5" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Quick Class Cards */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        {TURMAS_META.map((t, idx) => {
          const tStudents = students.filter((s) => s.turma === t.codigo);
          const tEval = tStudents.filter((s) => s.status === 'avaliado');
          const n45 = tEval.filter((s) => (s.nivel ?? 0) >= 4).length;
          const pct = tEval.length ? Math.round((n45 / tEval.length) * 100) : null;
          return (
            <motion.button
              key={t.codigo}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + idx * 0.04 }}
              onClick={() => onNavigateClass(t.codigo)}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-indigo-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/60"
            >
              <div className="flex w-full items-center justify-between">
                <span
                  className="inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-extrabold text-white"
                  style={{ backgroundColor: t.corPrimaria }}
                >
                  {t.nome}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  Abrir turma <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
              <div className="mt-3">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {t.professora}
                </p>
                <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                  {t.genero}
                </p>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-300">
                  {tEval.length > 0
                    ? `${tEval.length}/${tStudents.length} digitalizados`
                    : `${tStudents.length} na lista (pendente)`}
                </span>
                {pct !== null ? (
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">
                    {pct}% N4–N5
                  </span>
                ) : (
                  <span className="font-medium text-amber-600 dark:text-amber-400">
                    Lançamento manual
                  </span>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Chart 1: Level Distribution Bar + Donut */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Distribuição Geral por Níveis (SEDUC-SP)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Consolidado das 79 produções digitalizadas (3ºA, 5ºA e 5ºB)
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-12">
            <div className="h-60 sm:col-span-7">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={levelDistData} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                  <XAxis dataKey="shortName" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip
                    formatter={(val: unknown, _name, props) => [
                      `${val} estudantes (${props?.payload?.percentual ?? 0}%)`,
                      props?.payload?.subtitulo ?? '',
                    ]}
                    contentStyle={{
                      borderRadius: 12,
                      border: '1px solid #cbd5e1',
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="quantidade" radius={[8, 8, 0, 0]}>
                    {levelDistData.map((entry) => (
                      <Cell key={entry.shortName} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="h-56 sm:col-span-5">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={levelDistData.filter((d) => d.quantidade > 0)}
                    dataKey="quantidade"
                    nameKey="name"
                    innerRadius={45}
                    outerRadius={76}
                    paddingAngle={3}
                  >
                    {levelDistData
                      .filter((d) => d.quantidade > 0)
                      .map((entry) => (
                        <Cell key={entry.shortName} fill={entry.color} />
                      ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: unknown, name) => [`${val} estudantes`, String(name)]}
                    contentStyle={{ borderRadius: 12, fontSize: 12 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            {levelDistData.map((d) => (
              <span
                key={d.shortName}
                className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                {d.name}: <strong>{d.quantidade}</strong> ({d.percentual}%)
              </span>
            ))}
          </div>
        </div>

        {/* Chart 2: Class Comparison */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Comparativo entre Turmas Avaliadas
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Quantidade de estudantes por nível em cada turma com produções digitalizadas
            </p>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={classComparisonData}
                margin={{ top: 10, right: 16, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="turma" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Nível 5" stackId="a" fill="#059669" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Nível 4" stackId="a" fill="#0284c7" />
                <Bar dataKey="Nível 3" stackId="a" fill="#d97706" />
                <Bar dataKey="Nível 2" stackId="a" fill="#ea580c" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            {classComparisonData.map((c) => (
              <div
                key={c.codigo}
                className="rounded-xl bg-slate-50 px-3 py-2 text-center dark:bg-slate-800/60"
              >
                <p className="text-xs font-bold text-slate-700 dark:text-slate-200">{c.turma}</p>
                <p className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                  {c.consolidadoPct}% N4+N5
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Chart 3: Competency Radar */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Radar de Competências por Critério
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Percentual de atendimento aos critérios do Documento Orientador
              </p>
            </div>
            <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              <button
                onClick={() => setRadarMode('5ano')}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                  radarMode === '5ano'
                    ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-700 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                5º Anos (Carta)
              </button>
              <button
                onClick={() => setRadarMode('3ano')}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                  radarMode === '3ano'
                    ? 'bg-white text-rose-600 shadow-sm dark:bg-slate-700 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                3º Ano (Conto)
              </button>
            </div>
          </div>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                <PolarGrid strokeOpacity={0.3} />
                <PolarAngleAxis dataKey="criterio" tick={{ fontSize: 11 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                <Radar
                  name="Atendimento (%)"
                  dataKey="percentual"
                  stroke={radarMode === '5ano' ? '#2563eb' : '#e11d48'}
                  fill={radarMode === '5ano' ? '#3b82f6' : '#f43f5e'}
                  fillOpacity={0.35}
                />
                <Tooltip
                  formatter={(val: unknown, _name, props) => [
                    `${val}% (${props?.payload?.alunos ?? 0} estudantes)`,
                    props?.payload?.fullLabel ?? '',
                  ]}
                  contentStyle={{ borderRadius: 12, fontSize: 12 }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Citizen Solutions & 3rd Grade Episodes */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-1.5 text-base font-bold text-slate-900 dark:text-white">
                {radarMode === '5ano' ? (
                  <>
                    <ShieldCheck className="h-4 w-4 text-blue-600" />
                    Soluções Mais Reivindicadas nas Cartas (5ºA + 5ºB)
                  </>
                ) : (
                  <>
                    <BookOpen className="h-4 w-4 text-rose-600" />
                    Episódios Garantidos na Reescrita (3º Ano A)
                  </>
                )}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {radarMode === '5ano'
                  ? 'Levantamento das providências propostas pelos estudantes ao prefeito'
                  : 'Frequência de presença de cada episódio final de "Os Sete Corvos"'}
              </p>
            </div>
          </div>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={radarMode === '5ano' ? solutionsData : episodes3Data}
                layout="vertical"
                margin={{ top: 6, right: 24, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={165}
                  tick={{ fontSize: 11 }}
                />
                <Tooltip
                  formatter={(val: unknown) => [`${val} estudantes`, 'Registros']}
                  contentStyle={{ borderRadius: 12, fontSize: 12 }}
                />
                <Bar
                  dataKey="total"
                  fill={radarMode === '5ano' ? '#2563eb' : '#e11d48'}
                  radius={[0, 8, 8, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Featured Student Voices */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Sparkles className="h-4 w-4 text-amber-500" />
              Mural de Vozes dos Estudantes (Trechos Reais)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Clique em qualquer citação para abrir o texto manuscrito original e sua análise completa
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {featuredVoices.map((st) => (
            <button
              key={st.id}
              onClick={() => onSelectStudent(st)}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-left transition hover:border-indigo-400 hover:bg-indigo-50/40 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-indigo-500/50 dark:hover:bg-indigo-950/30"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    {st.turmaNome}
                  </span>
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    Nível {st.nivel}
                  </span>
                </div>
                <div className="mt-2.5 flex gap-2">
                  <Quote className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" />
                  <p className="line-clamp-3 text-xs italic leading-relaxed text-slate-700 dark:text-slate-200">
                    “{st.trechoDestaque}”
                  </p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-2 dark:border-slate-700/60">
                <span className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                  {st.nomeCompleto}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-400 transition group-hover:text-indigo-600" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
};
