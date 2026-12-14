import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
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
  Star,
  BarChart2,
  Hexagon,
} from 'lucide-react';
import type { StudentRecord, TurmaCodigo } from '../types/portfolio';
import {
  CRITERIOS_3ANO_LABELS,
  CRITERIOS_4ANO_LABELS,
  CRITERIOS_5ANO_LABELS,
  NIVEIS_INFO,
  TURMAS_META,
} from '../data/orientadorData';

interface DashboardViewProps {
  students: StudentRecord[];
  darkMode?: boolean;
  onSelectStudent: (student: StudentRecord) => void;
  onNavigateClass: (turma: TurmaCodigo) => void;
}

const LIGHT_LEVEL_COLORS: Record<number, string> = {
  5: '#184e59',
  4: '#4e8975',
  3: '#e08d49',
  2: '#c96f53',
  1: '#b91c1c',
};

const DARK_LEVEL_COLORS: Record<number, string> = {
  5: '#f6bd60',
  4: '#52b788',
  3: '#f49d37',
  2: '#e76f51',
  1: '#ef4444',
};

const SHORT_3ANO_LABELS: Record<string, string> = {
  ep1_anao_jantar: 'Anão & jantar',
  ep2_prova_comida: 'Prova pratos',
  ep3_anel_copo: 'Anel no copo',
  ep4_chegada_corvos: 'Chegada corvos',
  ep5_reconhece_anel: 'Achado do anel',
  ep6_desfecho_feliz: 'Volta para casa',
};

const SHORT_4ANO_LABELS: Record<string, string> = {
  r1_brincadeira: 'Brincadeira/tema',
  r2_onde_quando: 'Onde e quando',
  r3_quem: 'Participantes',
  r4_sequencia: 'Sequência 1ª p.',
  r5_sentimentos: 'Sentimentos',
  r6_desfecho: 'Desfecho',
};

const SHORT_5ANO_LABELS: Record<string, string> = {
  c1_estrutura_carta: 'Estrutura carta',
  c2_identificacao_contexto: 'Remetente/escola',
  c3_explica_problema: 'Problema na via',
  c4_argumenta_risco: 'Argumento risco',
  c5_pede_sugere_solucao: 'Pede soluções',
  c6_tom_respeitoso: 'Tom respeitoso',
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  students,
  darkMode = false,
  onSelectStudent,
  onNavigateClass,
}) => {
  const [radarMode, setRadarMode] = useState<'5ano' | '4ano' | '3ano'>('5ano');
  const [criterioView, setCriterioView] = useState<'ranking' | 'radar'>('ranking');

  const levelPalette = darkMode ? DARK_LEVEL_COLORS : LIGHT_LEVEL_COLORS;

  const evaluated = useMemo(
    () => students.filter((s) => s.status === 'avaliado' && s.nivel !== null),
    [students]
  );

  const kpis = useMemo(() => {
    const totalAlunos = students.length;
    const totalAvaliados = evaluated.length;
    const n5 = evaluated.filter((s) => s.nivel === 5).length;
    const pctN5 = totalAvaliados ? Math.round((n5 / totalAvaliados) * 100) : 0;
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
    return { totalAlunos, totalAvaliados, n5, pctN5, n45, pctN45, avgLevel, avgScore };
  }, [students, evaluated]);

  // Chart 1: Level Distribution Donut
  const levelDistData = useMemo(() => {
    return [5, 4, 3, 2, 1].map((lvl) => {
      const count = evaluated.filter((s) => s.nivel === lvl).length;
      const pct = evaluated.length ? Math.round((count / evaluated.length) * 100) : 0;
      const info = NIVEIS_INFO.find((n) => n.nivel === lvl)!;
      return {
        nivel: lvl,
        name: `Nível ${lvl}`,
        subtitulo: info.subtitulo,
        quantidade: count,
        percentual: pct,
        color: levelPalette[lvl],
      };
    });
  }, [evaluated, levelPalette]);

  // Chart 2: Class Comparison + Consolidation Trend
  const classComparisonData = useMemo(() => {
    const codes: TurmaCodigo[] = ['3A', '4A', '5A', '5B'];
    return codes.map((code) => {
      const meta = TURMAS_META.find((t) => t.codigo === code)!;
      const turmaEval = evaluated.filter((s) => s.turma === code);
      const total = turmaEval.length || 1;
      const n5 = turmaEval.filter((s) => s.nivel === 5).length;
      const n4 = turmaEval.filter((s) => s.nivel === 4).length;
      const n3 = turmaEval.filter((s) => s.nivel === 3).length;
      const n2 = turmaEval.filter((s) => s.nivel === 2).length;
      const consolidadoPct = Math.round(((n5 + n4) / total) * 100);
      const n5Pct = Math.round((n5 / total) * 100);
      return {
        turma: meta.nome,
        codigo: code,
        professora: meta.professora,
        'Nível 5': n5,
        'Nível 4': n4,
        'Níveis 2–3': n3 + n2,
        consolidadoPct,
        n5Pct,
        avaliados: turmaEval.length,
      };
    });
  }, [evaluated]);

  // Chart 3: Competency Criteria (Ranked + Radar)
  const criteriaData = useMemo(() => {
    const targetAno = radarMode === '3ano' ? 3 : radarMode === '4ano' ? 4 : 5;
    const labelsMap =
      radarMode === '3ano'
        ? CRITERIOS_3ANO_LABELS
        : radarMode === '4ano'
          ? CRITERIOS_4ANO_LABELS
          : CRITERIOS_5ANO_LABELS;
    const shortMap =
      radarMode === '3ano'
        ? SHORT_3ANO_LABELS
        : radarMode === '4ano'
          ? SHORT_4ANO_LABELS
          : SHORT_5ANO_LABELS;

    const group = evaluated.filter((s) => s.ano === targetAno && s.criteriosAtendidos);
    const total = group.length || 1;
    return Object.entries(labelsMap)
      .map(([key, label]) => {
        const count = group.filter(
          (s) => (s.criteriosAtendidos as unknown as Record<string, boolean>)?.[key]
        ).length;
        return {
          key,
          shortLabel: shortMap[key] || label,
          fullLabel: label.replace(/^\d+\.\s*/, ''),
          percentual: Math.round((count / total) * 100),
          alunos: count,
          total: group.length,
        };
      })
      .sort((a, b) => b.percentual - a.percentual);
  }, [evaluated, radarMode]);

  // Chart 4: Citizen Solutions (5th grade), Themes (4th grade) & Episodes (3rd grade)
  const solutionsData = useMemo(() => {
    const group5 = evaluated.filter((s) => s.ano === 5);
    const total5 = group5.length || 1;
    const counts: Record<string, number> = {};
    group5.forEach((s) => {
      (s.solucoesSugeridas || []).forEach((sol) => {
        counts[sol] = (counts[sol] || 0) + 1;
      });
    });
    return Object.entries(counts)
      .map(([name, total]) => ({
        name,
        total,
        pct: Math.round((total / total5) * 100),
      }))
      .sort((a, b) => b.total - a.total);
  }, [evaluated]);

  const relatos4Data = useMemo(() => {
    const group4 = evaluated.filter((s) => s.ano === 4);
    const total4 = group4.length || 1;
    const counts: Record<string, number> = {};
    group4.forEach((s) => {
      const tema = s.temaRelato?.trim() || 'Brincadeiras e vivências pessoais';
      counts[tema] = (counts[tema] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, total]) => ({
        name,
        total,
        pct: Math.round((total / total4) * 100),
      }))
      .sort((a, b) => b.total - a.total);
  }, [evaluated]);

  const episodes3Data = useMemo(() => {
    const group = evaluated.filter((s) => s.ano === 3 && s.criteriosAtendidos);
    const total3 = group.length || 1;
    return Object.entries(CRITERIOS_3ANO_LABELS).map(([key, label]) => {
      const total = group.filter(
        (s) => (s.criteriosAtendidos as unknown as Record<string, boolean>)?.[key]
      ).length;
      return {
        name: label.replace(/^\d+\.\s*/, ''),
        total,
        pct: Math.round((total / total3) * 100),
      };
    });
  }, [evaluated]);

  const featuredVoices = useMemo(() => {
    const pick = (turma: TurmaCodigo, limit: number) =>
      evaluated
        .filter((s) => s.turma === turma && s.trechoDestaque && s.trechoDestaque.length > 22)
        .sort((a, b) => (b.pontuacaoRubrica ?? 0) - (a.pontuacaoRubrica ?? 0))
        .slice(0, limit);
    return [...pick('3A', 2), ...pick('4A', 2), ...pick('5A', 2), ...pick('5B', 2)];
  }, [evaluated]);

  const kpiCards = [
    {
      label: 'Estudantes — Anos Iniciais',
      value: kpis.totalAlunos,
      trend: `↑ ${kpis.totalAvaliados} textos analisados`,
      icon: Users,
      lightBg: 'bg-[#f4eff7] border-[#dfd5ea]',
      darkBg: 'dark:bg-[#122334] dark:border-amber-500/20',
      waveFill: darkMode ? '#1c354f' : '#d2c2e4',
      iconStyle: 'bg-[#5a4a78]/12 text-[#4b3a69] dark:bg-amber-400/15 dark:text-[#f6bd60]',
      trendColor: 'text-[#4e8975] dark:text-[#52b788]',
    },
    {
      label: 'Excelência (Nível 5)',
      value: kpis.n5,
      trend: `↑ ${kpis.pctN5}% no nível máximo`,
      icon: Star,
      lightBg: 'bg-[#fbf0e6] border-[#edd4bd]',
      darkBg: 'dark:bg-[#192b3c] dark:border-amber-400/30',
      waveFill: darkMode ? '#d98a36' : '#e6a87c',
      iconStyle: 'bg-[#c96f32]/15 text-[#9a4d19] dark:bg-[#f6bd60]/20 dark:text-[#f6bd60]',
      trendColor: 'text-[#184e59] dark:text-[#f6bd60]',
    },
    {
      label: 'Consolidados (N4 + N5)',
      value: `${kpis.pctN45}%`,
      trend: `↑ ${kpis.n45} de ${kpis.totalAvaliados} produções`,
      icon: Award,
      lightBg: 'bg-[#ebf3ee] border-[#c8dfd1]',
      darkBg: 'dark:bg-[#122635] dark:border-emerald-500/25',
      waveFill: darkMode ? '#224c45' : '#8ec1a7',
      iconStyle: 'bg-[#356d57]/15 text-[#225240] dark:bg-emerald-400/15 dark:text-emerald-300',
      trendColor: 'text-[#225240] dark:text-emerald-300',
    },
    {
      label: 'Média Geral (Escala 1–5)',
      value: kpis.avgLevel.replace('.', ','),
      trend: `↑ Índice formativo: ${kpis.avgScore}/100`,
      icon: TrendingUp,
      lightBg: 'bg-[#eaf2f4] border-[#c6dce2]',
      darkBg: 'dark:bg-[#142538] dark:border-sky-400/25',
      waveFill: darkMode ? '#274666' : '#85b3c0',
      iconStyle: 'bg-[#184e59]/15 text-[#184e59] dark:bg-sky-400/15 dark:text-sky-300',
      trendColor: 'text-[#184e59] dark:text-[#f6bd60]',
    },
  ];

  const rankColors = darkMode
    ? ['#f6bd60', '#52b788', '#f49d37', '#60a5fa', '#e76f51', '#a78bfa']
    : ['#184e59', '#4e8975', '#e08d49', '#2b7a91', '#c96f53', '#6b7280'];

  const tooltipStyle = {
    borderRadius: 12,
    border: darkMode ? '1px solid rgba(246,189,96,0.3)' : '1px solid #dfd5be',
    backgroundColor: darkMode ? '#0f1e2e' : '#fffdf8',
    color: darkMode ? '#f8fafc' : '#172a34',
    fontSize: 12,
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* KPI Cards with Paper-Cut Wave Footers */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`relative overflow-hidden rounded-2xl border p-5 pb-8 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${card.lightBg} ${card.darkBg}`}
          >
            <div className="relative z-10 flex items-start justify-between gap-3">
              <div>
                <div
                  className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl ${card.iconStyle}`}
                >
                  <card.icon className="h-5 w-5" />
                </div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#4c616c] dark:text-slate-300">
                  {card.label}
                </p>
                <p className="mt-1 text-3xl font-extrabold tracking-tight text-[#122630] dark:text-white">
                  {card.value}
                </p>
                <p className={`mt-1 text-xs font-bold ${card.trendColor}`}>{card.trend}</p>
              </div>
            </div>

            {/* Layered Paper-Cut Wave SVG */}
            <svg
              viewBox="0 0 320 56"
              preserveAspectRatio="none"
              className="pointer-events-none absolute right-0 bottom-0 left-0 h-11 w-full opacity-50 dark:opacity-35"
            >
              <path
                d="M0,36 C60,12 120,48 190,26 C245,8 285,32 320,20 L320,56 L0,56 Z"
                fill={card.waveFill}
              />
              <path
                d="M0,45 C85,28 150,52 230,36 C275,26 300,42 320,38 L320,56 L0,56 Z"
                fill={card.waveFill}
                opacity="0.7"
              />
            </svg>
          </motion.div>
        ))}
      </div>

      {/* Quick Class Cards */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        {TURMAS_META.map((t, idx) => {
          const tStudents = students.filter((s) => s.turma === t.codigo);
          const tEval = tStudents.filter((s) => s.status === 'avaliado');
          const n45 = tEval.filter((s) => (s.nivel ?? 0) >= 4).length;
          const n5 = tEval.filter((s) => s.nivel === 5).length;
          const pct = tEval.length ? Math.round((n45 / tEval.length) * 100) : null;
          return (
            <motion.button
              key={t.codigo}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + idx * 0.04 }}
              onClick={() => onNavigateClass(t.codigo)}
              className="editorial-card flex flex-col justify-between rounded-2xl border p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#184e59] hover:shadow-md dark:hover:border-[#f6bd60]/60"
            >
              <div className="flex w-full items-center justify-between">
                <span
                  className="inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-extrabold text-white"
                  style={{ backgroundColor: t.corPrimaria }}
                >
                  {t.nome}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#184e59] dark:text-[#f6bd60]">
                  Abrir turma <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
              <div className="mt-3">
                <p className="text-xs font-semibold text-[#4c616c] dark:text-slate-400">
                  {t.professora}
                </p>
                <p className="mt-0.5 text-sm font-bold text-[#172a34] dark:text-white">
                  {t.genero}
                </p>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-[#efe8d8] pt-2.5 text-xs dark:border-slate-800">
                <span className="text-[#4c616c] dark:text-slate-300">
                  {tEval.length > 0
                    ? `${tEval.length}/${tStudents.length} avaliados (${n5} N5)`
                    : `${tStudents.length} na lista (pendente)`}
                </span>
                {pct !== null ? (
                  <span className="font-extrabold text-[#2b6b56] dark:text-[#52b788]">
                    {pct}% N4–N5
                  </span>
                ) : (
                  <span className="font-semibold text-[#c7712b] dark:text-[#f6bd60]">
                    Lançamento
                  </span>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Chart 1: Thick Donut with Centered Metric & Aligned Breakdown */}
        <div className="editorial-card rounded-2xl border p-5 shadow-sm lg:col-span-6">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-base font-extrabold text-[#172a34] dark:text-white">
                <BarChart2 className="h-4 w-4 text-[#184e59] dark:text-[#f6bd60]" />
                Distribuição Geral por Níveis (SEDUC-SP)
              </h3>
              <p className="text-xs text-[#4c616c] dark:text-slate-400">
                Visão acolhedora das {kpis.totalAvaliados} produções digitalizadas (3ºA, 4ºA, 5ºA e 5ºB)
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-12">
            <div className="relative h-60 sm:col-span-6">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={levelDistData.filter((d) => d.quantidade > 0)}
                    dataKey="quantidade"
                    nameKey="name"
                    innerRadius={64}
                    outerRadius={92}
                    paddingAngle={3}
                    cornerRadius={6}
                    stroke="none"
                  >
                    {levelDistData
                      .filter((d) => d.quantidade > 0)
                      .map((entry) => (
                        <Cell key={entry.nivel} fill={entry.color} />
                      ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: unknown, name) => [`${val} estudantes`, String(name)]}
                    contentStyle={tooltipStyle}
                  />
                </PieChart>
              </ResponsiveContainer>

              {/* Center Metric */}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-3xl font-extrabold tracking-tight text-[#122630] dark:text-white">
                  {kpis.pctN45}%
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#4c616c] dark:text-[#f6bd60]">
                  Níveis 4 e 5
                </span>
                <span className="text-[10px] text-[#4c616c] dark:text-slate-400">
                  {kpis.totalAvaliados} textos
                </span>
              </div>
            </div>

            {/* Aligned Right Breakdown */}
            <div className="space-y-2.5 sm:col-span-6">
              {levelDistData
                .filter((d) => d.quantidade > 0 || d.nivel >= 2)
                .map((d) => (
                  <div
                    key={d.nivel}
                    className="flex items-center justify-between rounded-xl border border-[#efe8d8] bg-[#faf6ed] px-3 py-2 dark:border-slate-800 dark:bg-[#0e1c2b]"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: d.color }}
                      />
                      <div>
                        <p className="text-xs font-bold text-[#172a34] dark:text-white">{d.name}</p>
                        <p className="text-[10px] text-[#4c616c] dark:text-slate-400">
                          {d.quantidade} estudantes
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-extrabold text-[#184e59] dark:text-[#f6bd60]">
                      {d.percentual}%
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* Chart 2: Class Comparison + Consolidation Line */}
        <div className="editorial-card rounded-2xl border p-5 shadow-sm lg:col-span-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-base font-extrabold text-[#172a34] dark:text-white">
                <TrendingUp className="h-4 w-4 text-[#4e8975] dark:text-[#f6bd60]" />
                Desempenho & Consolidação por Turma
              </h3>
              <p className="text-xs text-[#4c616c] dark:text-slate-400">
                Quantidade por faixa de nível e taxa de consolidação (N4+N5)
              </p>
            </div>
          </div>

          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={classComparisonData}
                margin={{ top: 10, right: 16, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(24,78,89,0.12)'}
                  vertical={false}
                />
                <XAxis
                  dataKey="turma"
                  tick={{ fontSize: 12, fill: darkMode ? '#cbd5e1' : '#334155' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="left"
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: darkMode ? '#94a3b8' : '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fontSize: 11, fill: darkMode ? '#f6bd60' : '#184e59' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar
                  yAxisId="left"
                  dataKey="Nível 5"
                  fill={levelPalette[5]}
                  radius={[6, 6, 0, 0]}
                  barSize={18}
                />
                <Bar
                  yAxisId="left"
                  dataKey="Nível 4"
                  fill={levelPalette[4]}
                  radius={[6, 6, 0, 0]}
                  barSize={18}
                />
                <Bar
                  yAxisId="left"
                  dataKey="Níveis 2–3"
                  fill={levelPalette[3]}
                  radius={[6, 6, 0, 0]}
                  barSize={18}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="consolidadoPct"
                  name="% N4+N5"
                  stroke={darkMode ? '#f6bd60' : '#c96f32'}
                  strokeWidth={3}
                  dot={{ r: 5, fill: darkMode ? '#f6bd60' : '#c96f32', strokeWidth: 2, stroke: '#fff' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-[#efe8d8] pt-3 sm:grid-cols-4 dark:border-slate-800">
            {classComparisonData.map((c) => (
              <div
                key={c.codigo}
                className="rounded-xl border border-[#efe8d8] bg-[#faf6ed] px-3 py-2 text-center dark:border-slate-800 dark:bg-[#0e1c2b]"
              >
                <p className="text-xs font-bold text-[#172a34] dark:text-slate-200">{c.turma}</p>
                <p className="text-sm font-extrabold text-[#184e59] dark:text-[#f6bd60]">
                  {c['Nível 5']} N5 ({c.n5Pct}%)
                </p>
                <p className="text-[10px] font-semibold text-[#4e8975] dark:text-[#52b788]">
                  {c.consolidadoPct}% em N4+N5
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Chart 3: Ranked Criteria Bars ("Top Skills" style) + Unclipped Radar Toggle */}
        <div className="editorial-card rounded-2xl border p-5 shadow-sm lg:col-span-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-base font-extrabold text-[#172a34] dark:text-white">
                <Star className="h-4 w-4 text-[#e08d49] dark:text-[#f6bd60]" />
                Domínio dos Critérios (Documento Orientador)
              </h3>
              <p className="text-xs text-[#4c616c] dark:text-slate-400">
                Percentual de estudantes que atenderam plenamente cada critério
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <div className="inline-flex rounded-xl bg-[#efe8d8] p-0.5 dark:bg-[#0e1c2b]">
                <button
                  onClick={() => setRadarMode('5ano')}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                    radarMode === '5ano'
                      ? 'bg-[#184e59] text-white shadow-sm dark:bg-[#f6bd60] dark:text-[#0b1622]'
                      : 'text-[#4c616c] dark:text-slate-400'
                  }`}
                >
                  5º Anos
                </button>
                <button
                  onClick={() => setRadarMode('4ano')}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                    radarMode === '4ano'
                      ? 'bg-[#184e59] text-white shadow-sm dark:bg-[#f6bd60] dark:text-[#0b1622]'
                      : 'text-[#4c616c] dark:text-slate-400'
                  }`}
                >
                  4º Ano
                </button>
                <button
                  onClick={() => setRadarMode('3ano')}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                    radarMode === '3ano'
                      ? 'bg-[#184e59] text-white shadow-sm dark:bg-[#f6bd60] dark:text-[#0b1622]'
                      : 'text-[#4c616c] dark:text-slate-400'
                  }`}
                >
                  3º Ano
                </button>
              </div>

              <button
                onClick={() => setCriterioView((v) => (v === 'ranking' ? 'radar' : 'ranking'))}
                className="inline-flex items-center gap-1 rounded-xl border border-[#dfd5be] bg-[#faf6ed] px-2.5 py-1 text-xs font-bold text-[#184e59] transition hover:bg-[#efe8d8] dark:border-amber-500/25 dark:bg-[#0e1c2b] dark:text-[#f6bd60]"
                title="Alternar entre Barras Ranqueadas e Radar"
              >
                <Hexagon className="h-3.5 w-3.5" />
                {criterioView === 'ranking' ? 'Ver Radar' : 'Ver Barras'}
              </button>
            </div>
          </div>

          {criterioView === 'ranking' ? (
            <div className="space-y-3">
              {criteriaData.map((item, idx) => (
                <div key={item.key} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#efe8d8] text-[11px] font-extrabold text-[#184e59] dark:bg-[#182e44] dark:text-[#f6bd60]">
                        {idx + 1}
                      </span>
                      <span className="truncate font-semibold text-[#172a34] dark:text-slate-200">
                        {item.fullLabel}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="text-[11px] text-[#4c616c] dark:text-slate-400">
                        {item.alunos}/{item.total}
                      </span>
                      <span className="min-w-[36px] text-right font-extrabold text-[#184e59] dark:text-[#f6bd60]">
                        {item.percentual}%
                      </span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#efe8d8] dark:bg-[#0e1c2b]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.percentual}%` }}
                      transition={{ duration: 0.5, delay: idx * 0.05 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: rankColors[idx % rankColors.length] }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart
                  cx="50%"
                  cy="50%"
                  outerRadius="58%"
                  margin={{ top: 16, right: 36, bottom: 16, left: 36 }}
                  data={criteriaData}
                >
                  <PolarGrid
                    stroke={darkMode ? 'rgba(246,189,96,0.2)' : 'rgba(24,78,89,0.2)'}
                  />
                  <PolarAngleAxis
                    dataKey="shortLabel"
                    tick={{
                      fontSize: 11,
                      fontWeight: 600,
                      fill: darkMode ? '#e2e8f0' : '#172a34',
                    }}
                  />
                  <PolarRadiusAxis
                    angle={30}
                    domain={[0, 100]}
                    tick={{ fontSize: 10, fill: darkMode ? '#94a3b8' : '#64748b' }}
                  />
                  <Radar
                    name="Atendimento (%)"
                    dataKey="percentual"
                    stroke={darkMode ? '#f6bd60' : '#184e59'}
                    fill={darkMode ? '#f6bd60' : '#4e8975'}
                    fillOpacity={0.38}
                  />
                  <Tooltip
                    formatter={(val: unknown, _name, props) => [
                      `${val}% (${props?.payload?.alunos ?? 0}/${props?.payload?.total ?? 0} estudantes)`,
                      props?.payload?.fullLabel ?? '',
                    ]}
                    contentStyle={tooltipStyle}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Chart 4: Citizen Solutions / 4th Grade Experiences / 3rd Grade Episodes Ranked Bars */}
        <div className="editorial-card rounded-2xl border p-5 shadow-sm lg:col-span-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-base font-extrabold text-[#172a34] dark:text-white">
                {radarMode === '5ano' ? (
                  <>
                    <ShieldCheck className="h-4 w-4 text-[#184e59] dark:text-[#f6bd60]" />
                    Soluções Cidadãs Reivindicadas (5ºA + 5ºB)
                  </>
                ) : radarMode === '4ano' ? (
                  <>
                    <BookOpen className="h-4 w-4 text-[#047857] dark:text-[#f6bd60]" />
                    Experiências & Brincadeiras Relatadas (4ºA)
                  </>
                ) : (
                  <>
                    <BookOpen className="h-4 w-4 text-[#4e8975] dark:text-[#f6bd60]" />
                    Episódios Garantidos em “Os Sete Corvos” (3ºA)
                  </>
                )}
              </h3>
              <p className="text-xs text-[#4c616c] dark:text-slate-400">
                {radarMode === '5ano'
                  ? 'Providências mais propostas pelos estudantes nas cartas ao prefeito'
                  : radarMode === '4ano'
                    ? 'Temáticas vividas pelos estudantes do 4º Ano A nos relatos pessoais'
                    : 'Frequência de cada episódio na reescrita dos estudantes'}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {(radarMode === '5ano'
              ? solutionsData
              : radarMode === '4ano'
                ? relatos4Data
                : episodes3Data
            ).map((item, idx) => (
              <div key={item.name} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#efe8d8] text-[11px] font-extrabold text-[#184e59] dark:bg-[#182e44] dark:text-[#f6bd60]">
                      {idx + 1}
                    </span>
                    <span className="truncate font-semibold text-[#172a34] dark:text-slate-200">
                      {item.name}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-[11px] text-[#4c616c] dark:text-slate-400">
                      {item.total}{' '}
                      {radarMode === '5ano' ? 'cartas' : radarMode === '4ano' ? 'relatos' : 'textos'}
                    </span>
                    <span className="min-w-[36px] text-right font-extrabold text-[#184e59] dark:text-[#f6bd60]">
                      {item.pct}%
                    </span>
                  </div>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#efe8d8] dark:bg-[#0e1c2b]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${item.pct}%` }}
                    transition={{ duration: 0.5, delay: idx * 0.05 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: rankColors[idx % rankColors.length] }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Featured Student Voices */}
      <div className="editorial-card rounded-2xl border p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-base font-extrabold text-[#172a34] dark:text-white">
              <Sparkles className="h-4 w-4 text-[#e08d49] dark:text-[#f6bd60]" />
              Mural de Vozes dos Estudantes (Trechos Reais)
            </h3>
            <p className="text-xs text-[#4c616c] dark:text-slate-400">
              Clique em qualquer citação para abrir o manuscrito original hospedado no Supabase
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          {featuredVoices.map((st) => (
            <button
              key={st.id}
              onClick={() => onSelectStudent(st)}
              className="group flex flex-col justify-between rounded-xl border border-[#e4dac4] bg-[#faf6ed] p-4 text-left transition hover:border-[#184e59] hover:bg-white dark:border-slate-800 dark:bg-[#0e1c2b] dark:hover:border-[#f6bd60]/60 dark:hover:bg-[#16293d]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#184e59] dark:text-[#f6bd60]">
                    {st.turmaNome}
                  </span>
                  <span className="rounded-full bg-[#4e8975]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#225240] dark:bg-emerald-500/20 dark:text-emerald-300">
                    Nível {st.nivel}
                  </span>
                </div>
                <div className="mt-2.5 flex gap-2">
                  <Quote className="mt-0.5 h-4 w-4 shrink-0 text-[#e08d49] dark:text-[#f6bd60]" />
                  <p className="line-clamp-3 text-xs italic leading-relaxed text-[#334650] dark:text-slate-200">
                    “{st.trechoDestaque}”
                  </p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-[#e4dac4]/70 pt-2 dark:border-slate-700/60">
                <span className="truncate text-xs font-bold text-[#172a34] dark:text-white">
                  {st.nomeCompleto}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#4c616c] transition group-hover:text-[#184e59] dark:group-hover:text-[#f6bd60]" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
};
