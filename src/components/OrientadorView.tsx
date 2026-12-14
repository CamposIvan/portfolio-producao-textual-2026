import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpenCheck, HeartHandshake, CheckCircle2, Layers, Award } from 'lucide-react';
import { NIVEIS_INFO, ORIENTADOR_PROPOSTAS, SCHOOL_INFO } from '../data/orientadorData';

export const OrientadorView: React.FC = () => {
  const [selectedYear, setSelectedYear] = useState<3 | 4 | 5>(5);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Guiding Principle Banner */}
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-6 shadow-sm dark:border-emerald-500/20 dark:from-emerald-950/40 dark:via-slate-900 dark:to-teal-950/30">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600/10 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
              <HeartHandshake className="h-3.5 w-3.5" />
              Princípio Avaliativo SEDUC-SP • {SCHOOL_INFO.autorOrientador}
            </span>
            <h2 className="mt-3 text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
              Análise Formativa e Valorativa da Escrita
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              Conforme o Documento Orientador da 5ª Sondagem (2026), a classificação nos cinco níveis{' '}
              <strong>não deve considerar apenas aspectos ortográficos</strong>, mas principalmente a
              organização global do texto, a sequência das ideias, a coerência com o gênero proposto
              e <strong>o que o estudante já consegue realizar com autonomia</strong> — mantendo caráter
              diagnóstico e acolhedor para subsidiar a continuidade das aprendizagens em 2027.
            </p>
          </div>
          <div className="shrink-0 rounded-xl border border-emerald-200/80 bg-white/80 p-4 text-xs dark:border-emerald-500/20 dark:bg-slate-900/70">
            <p className="font-bold text-emerald-800 dark:text-emerald-300">
              Diretriz desta Curadoria
            </p>
            <ul className="mt-2 space-y-1 text-slate-600 dark:text-slate-300">
              <li>• Foco na intenção comunicativa e sentido</li>
              <li>• Ortografia lida em contexto de desenvolvimento</li>
              <li>• Valorização da autoria infantil e cidadã</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Proposals by Grade */}
      <div>
        <div className="mb-3 flex items-center gap-2">
          <BookOpenCheck className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Propostas Oficiais de Produção Textual (Anos Iniciais — 3º, 4º e 5º Anos)
          </h3>
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {ORIENTADOR_PROPOSTAS.map((prop, idx) => (
            <motion.div
              key={prop.ano}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                {prop.ano}
              </span>
              <h4 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                {prop.genero}
              </h4>
              <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                {prop.turma}
              </p>
              <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
                <strong>Texto/Tema-base:</strong> {prop.textoBase}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {prop.habilidade}
              </p>
              <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                <p className="mb-2 text-xs font-bold text-slate-700 dark:text-slate-200">
                  Critérios / Episódios Esperados:
                </p>
                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  {prop.episodios.map((ep, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                      <span>{ep}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Interactive 5-Level Matrix */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Matriz dos 5 Níveis de Produção Textual (COAIN / SEDUC-SP)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Selecione o ano escolar para consultar os descritores específicos de cada nível
              </p>
            </div>
          </div>

          <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            {([3, 4, 5] as const).map((yr) => (
              <button
                key={yr}
                onClick={() => setSelectedYear(yr)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                  selectedYear === yr
                    ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-700 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {yr}º Ano
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-5">
          {NIVEIS_INFO.slice()
            .sort((a, b) => a.nivel - b.nivel)
            .map((info) => {
              const desc =
                selectedYear === 3
                  ? info.descricao3Ano
                  : selectedYear === 4
                    ? info.descricao4Ano
                    : info.descricao5Ano;
              return (
                <div
                  key={info.nivel}
                  className={`flex flex-col rounded-xl border p-4 ${info.bgClass} ${info.borderClass}`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-sm font-extrabold ${info.textClass}`}>
                      {info.titulo}
                    </span>
                    <Award className={`h-4 w-4 ${info.textClass}`} />
                  </div>
                  <p className="mt-1 text-xs font-bold text-slate-800 dark:text-slate-100">
                    {info.subtitulo}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {desc}
                  </p>
                </div>
              );
            })}
        </div>
      </div>
    </motion.div>
  );
};
