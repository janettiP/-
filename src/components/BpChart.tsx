import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Calendar,
  Info,
  Heart,
  Activity,
  CalendarDays,
  CalendarRange,
  Layers,
  Sparkles,
  Sun,
  Moon,
} from 'lucide-react';
import { AppLanguage, BpReading, UserProfile } from '../types';
import { classifyBloodPressure, formatRussianDateTime } from '../utils/bloodPressureUtils';
import { groupReadingsByDay, groupReadingsByWeek } from '../utils/dayWeekUtils';
import { getTranslation } from '../utils/translations';

interface BpChartProps {
  readings: BpReading[];
  profile: UserProfile;
  language?: AppLanguage;
}

type ChartAggregationMode = 'points' | 'days' | 'weeks';

export const BpChart: React.FC<BpChartProps> = ({ readings, profile, language = 'uk' }) => {
  const t = getTranslation(language);
  const [timeframe, setTimeframe] = useState<'7d' | '14d' | '30d' | 'all'>('7d');
  const [aggMode, setAggMode] = useState<ChartAggregationMode>('days');
  const [hoveredPoint, setHoveredPoint] = useState<any | null>(null);

  // Групування
  const allDays = useMemo(() => groupReadingsByDay(readings, language), [readings, language]);
  const allWeeks = useMemo(() => groupReadingsByWeek(readings, language), [readings, language]);

  // Сортування за часом (від старих до нових для графіка)
  const chartData = useMemo(() => {
    const now = new Date();
    const sorted = [...readings].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    let filtered = sorted;
    if (timeframe === '7d') {
      filtered = sorted.filter(
        (r) => (now.getTime() - new Date(r.timestamp).getTime()) / (1000 * 3600 * 24) <= 7
      );
    } else if (timeframe === '14d') {
      filtered = sorted.filter(
        (r) => (now.getTime() - new Date(r.timestamp).getTime()) / (1000 * 3600 * 24) <= 14
      );
    } else if (timeframe === '30d') {
      filtered = sorted.filter(
        (r) => (now.getTime() - new Date(r.timestamp).getTime()) / (1000 * 3600 * 24) <= 30
      );
    }

    if (aggMode === 'days') {
      // Групуємо за днями для відфільтрованих
      const days = groupReadingsByDay(filtered);
      return days.sort((a, b) => a.date.getTime() - b.date.getTime());
    }

    if (aggMode === 'weeks') {
      // Групуємо за тижнями
      const weeks = groupReadingsByWeek(readings);
      return weeks.sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
    }

    return filtered;
  }, [readings, timeframe, aggMode]);

  // Розрахунок тренду систолічного тиску
  const trend = useMemo(() => {
    if (readings.length < 3) {
      return {
        type: 'neutral',
        text:
          language === 'uk'
            ? 'Замало даних для розрахунку тренду'
            : language === 'en'
            ? 'Not enough data to calculate trend'
            : 'Недостаточно данных для расчета тренда',
      };
    }
    const sorted = [...readings].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
    const firstHalf = sorted.slice(0, Math.floor(sorted.length / 2));
    const secondHalf = sorted.slice(Math.floor(sorted.length / 2));

    const avg1 = firstHalf.reduce((acc, r) => acc + r.systolic, 0) / firstHalf.length;
    const avg2 = secondHalf.reduce((acc, r) => acc + r.systolic, 0) / secondHalf.length;
    const diff = avg2 - avg1;

    if (diff > 4) {
      return {
        type: 'up',
        text:
          language === 'uk'
            ? `Тиск зростає (+${diff.toFixed(1)} ${t.mmhg}) — посильте контроль`
            : language === 'en'
            ? `BP is rising (+${diff.toFixed(1)} ${t.mmhg}) — increase monitoring`
            : `Давление растет (+${diff.toFixed(1)} ${t.mmhg}) — усильте контроль`,
      };
    }
    if (diff < -4) {
      return {
        type: 'down',
        text:
          language === 'uk'
            ? `Тиск знижується (${diff.toFixed(1)} ${t.mmhg}) — позитивна динаміка`
            : language === 'en'
            ? `BP is decreasing (${diff.toFixed(1)} ${t.mmhg}) — positive trend`
            : `Давление снижается (${diff.toFixed(1)} ${t.mmhg}) — положительная динамика`,
      };
    }
    return {
      type: 'neutral',
      text:
        language === 'uk'
          ? 'Показники тиску стабільні'
          : language === 'en'
          ? 'Blood pressure readings are stable'
          : 'Показатели давления стабильны',
    };
  }, [readings, language, t.mmhg]);

  // Розміри SVG графіка
  const svgWidth = 800;
  const svgHeight = 300;
  const padding = { top: 25, right: 30, bottom: 45, left: 50 };

  const minSys = 50;
  const maxSys = 200;

  const getX = (index: number, total: number) => {
    if (total <= 1) return padding.left + (svgWidth - padding.left - padding.right) / 2;
    return padding.left + (index / (total - 1)) * (svgWidth - padding.left - padding.right);
  };

  const getY = (val: number) => {
    const clamped = Math.max(minSys, Math.min(maxSys, val));
    const usableHeight = svgHeight - padding.top - padding.bottom;
    return svgHeight - padding.bottom - ((clamped - minSys) / (maxSys - minSys)) * usableHeight;
  };

  // Вікова зелена зона норми
  const normTop = getY(profile.targetSysMax || 135);
  const normBottom = getY(profile.targetDiaMin || 70);

  return (
    <div
      className="bg-white/70 dark:bg-slate-900/50 backdrop-blur-md rounded-2xl border border-slate-200/70 dark:border-white/10 shadow-xs p-4 sm:p-5 mb-6"
      id="bp-chart-card"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center space-x-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center">
              <Activity className="w-5 h-5 text-rose-500 mr-2" />
              {t.tabChart}
            </h3>
            {trend.type === 'up' && (
              <span className="inline-flex items-center bg-rose-500/15 text-rose-700 dark:text-rose-300 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-rose-500/30 backdrop-blur-xs">
                <TrendingUp className="w-3 h-3 mr-1" />
                {t.trendRising}
              </span>
            )}
            {trend.type === 'down' && (
              <span className="inline-flex items-center bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-emerald-500/30 backdrop-blur-xs">
                <TrendingDown className="w-3 h-3 mr-1" />
                {t.trendFalling}
              </span>
            )}
            {trend.type === 'neutral' && (
              <span className="inline-flex items-center bg-white/60 dark:bg-white/5 text-slate-700 dark:text-slate-300 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-slate-200/60 dark:border-white/10 backdrop-blur-xs">
                <Minus className="w-3 h-3 mr-1" />
                {t.trendStable}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{trend.text}</p>
        </div>

        {/* Перемикачі: Режим агрегації (Дні/Тижні/Точки) + Період */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Режим агрегації */}
          <div className="flex items-center space-x-1 bg-white/60 dark:bg-white/5 p-1 rounded-xl border border-slate-200/60 dark:border-white/10 shadow-2xs backdrop-blur-xs">
            <button
              onClick={() => setAggMode('days')}
              className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all flex items-center space-x-1 cursor-pointer ${
                aggMode === 'days'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5 text-rose-500" />
              <span>{t.byDays}</span>
            </button>
            <button
              onClick={() => setAggMode('weeks')}
              className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all flex items-center space-x-1 cursor-pointer ${
                aggMode === 'weeks'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <CalendarRange className="w-3.5 h-3.5 text-indigo-500" />
              <span>{t.byWeeks}</span>
            </button>
            <button
              onClick={() => setAggMode('points')}
              className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all flex items-center space-x-1 cursor-pointer ${
                aggMode === 'points'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-sky-500" />
              <span>{t.byPoints}</span>
            </button>
          </div>

          {/* Період (для днів та замірів) */}
          {aggMode !== 'weeks' && (
            <div className="flex items-center space-x-1 bg-white/60 dark:bg-white/5 p-1 rounded-lg border border-slate-200/60 dark:border-white/10 backdrop-blur-xs">
              {(['7d', '14d', '30d', 'all'] as const).map((time) => (
                <button
                  key={time}
                  onClick={() => setTimeframe(time)}
                  className={`px-2 py-0.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
                    timeframe === time
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs font-bold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {time === '7d' ? t.period7d : time === '14d' ? t.period14d : time === '30d' ? t.period30d : t.periodAll}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Легенда */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-xs mb-3 pb-2 border-b border-slate-100 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center">
            <span className="w-3.5 h-3.5 bg-rose-600 rounded-full mr-1.5" />
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              {aggMode === 'weeks' ? `${t.systolicLabel} (${t.systolicShort})` : `${t.systolicLabel} (${t.systolicShort})`}
            </span>
          </div>
          <div className="flex items-center">
            <span className="w-3.5 h-3.5 bg-blue-600 rounded-full mr-1.5" />
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              {aggMode === 'weeks' ? `${t.diastolicLabel} (${t.diastolicShort})` : `${t.diastolicLabel} (${t.diastolicShort})`}
            </span>
          </div>
          <div className="flex items-center">
            <span className="w-3.5 h-3.5 bg-emerald-100 border border-emerald-400 rounded mr-1.5" />
            <span className="text-slate-600 dark:text-slate-400">{t.ageNorms} ({profile.targetSysMax}/{profile.targetDiaMin})</span>
          </div>
        </div>

        <span className="text-[11px] text-slate-400">
          {aggMode === 'weeks'
            ? `${t.byWeeks}: ${chartData.length}`
            : aggMode === 'days'
            ? `${t.byDays}: ${chartData.length}`
            : `${t.byPoints}: ${chartData.length}`}
        </span>
      </div>

      {/* Графік SVG */}
      {chartData.length === 0 ? (
        <div className="py-16 text-center text-slate-400 text-xs">
          {t.noReadings}
        </div>
      ) : aggMode === 'weeks' ? (
        /* ================= ТИЖНЕВИЙ СТОВПЧАСТИЙ ГРАФІК ================= */
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {(chartData as any[]).map((week) => (
              <div
                key={week.weekKey}
                className={`p-3.5 rounded-xl border flex flex-col justify-between transition-all backdrop-blur-xs ${
                  week.isCurrentWeek
                    ? 'bg-indigo-50/70 dark:bg-indigo-950/40 border-indigo-300 dark:border-indigo-700 ring-1 ring-indigo-200 dark:ring-indigo-800 shadow-2xs'
                    : 'bg-white/75 dark:bg-slate-800/70 border-slate-200/90 dark:border-slate-700 shadow-2xs hover:bg-white/90'
                }`}
              >
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200">
                      {week.rangeLabel}
                    </span>
                    {week.isCurrentWeek && (
                      <span className="bg-indigo-600 text-white text-[9px] font-black px-1.5 py-0.2 rounded">
                        {language === 'uk' ? 'ПОТОЧНИЙ' : language === 'en' ? 'CURRENT' : 'ТЕКУЩИЙ'}
                      </span>
                    )}
                  </div>
                  <div className="flex items-baseline space-x-1.5 my-1.5">
                    <span className="text-2xl font-black text-slate-900 dark:text-white">
                      {week.avgSys} / {week.avgDia}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold">{t.mmhg}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700 text-[11px] space-y-0.5">
                  <div className="flex justify-between text-slate-500 dark:text-slate-400">
                    <span>{t.totalReadings}:</span>
                    <strong className="text-slate-800 dark:text-slate-200">{week.totalReadings}</strong>
                  </div>
                  <div className="flex justify-between text-slate-500 dark:text-slate-400">
                    <span>{t.zoneNormal}:</span>
                    <strong className="text-emerald-700 dark:text-emerald-400">{week.normalPercent}%</strong>
                  </div>
                  <div className="flex justify-between text-slate-500 dark:text-slate-400">
                    <span>{t.avgPulse}:</span>
                    <strong className="text-slate-800 dark:text-slate-200">{week.avgPulse} {t.bpm}</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* ================= ДЕННИЙ / ТОЧКОВИЙ SVG ГРАФІК ================= */
        <div className="relative overflow-x-auto">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="w-full h-auto min-w-[550px] overflow-visible"
          >
            <defs>
              <linearGradient id="sysGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#e11d48" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#e11d48" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Зона вікової норми */}
            <rect
              x={padding.left}
              y={normTop}
              width={svgWidth - padding.left - padding.right}
              height={Math.max(0, normBottom - normTop)}
              fill="#10b981"
              fillOpacity="0.1"
            />
            <line
              x1={padding.left}
              y1={normTop}
              x2={svgWidth - padding.right}
              y2={normTop}
              stroke="#10b981"
              strokeDasharray="4 4"
              strokeWidth="1.5"
            />
            <line
              x1={padding.left}
              y1={normBottom}
              x2={svgWidth - padding.right}
              y2={normBottom}
              stroke="#10b981"
              strokeDasharray="4 4"
              strokeWidth="1.5"
            />

            {/* Горизонтальні лінії сітки */}
            {[60, 80, 100, 120, 140, 160, 180].map((val) => {
              const y = getY(val);
              return (
                <g key={val}>
                  <line
                    x1={padding.left}
                    y1={y}
                    x2={svgWidth - padding.right}
                    y2={y}
                    stroke="#f1f5f9"
                    className="dark:stroke-slate-800"
                    strokeWidth="1"
                  />
                  <text
                    x={padding.left - 10}
                    y={y + 3}
                    textAnchor="end"
                    className="text-[10px] fill-slate-400 font-mono"
                  >
                    {val}
                  </text>
                </g>
              );
            })}

            {/* Лінії графіка SYS та DIA */}
            {chartData.length > 1 && (
              <>
                {/* Систолічна лінія */}
                <polyline
                  fill="none"
                  stroke="#e11d48"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={chartData
                    .map(
                      (d: any, i: number) =>
                        `${getX(i, chartData.length)},${getY(
                          aggMode === 'days' ? d.avgSys : d.systolic
                        )}`
                    )
                    .join(' ')}
                />

                {/* Діастолічна лінія */}
                <polyline
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={chartData
                    .map(
                      (d: any, i: number) =>
                        `${getX(i, chartData.length)},${getY(
                          aggMode === 'days' ? d.avgDia : d.diastolic
                        )}`
                    )
                    .join(' ')}
                />
              </>
            )}

            {/* Точки на графіку */}
            {chartData.map((d: any, i: number) => {
              const sysVal = aggMode === 'days' ? d.avgSys : d.systolic;
              const diaVal = aggMode === 'days' ? d.avgDia : d.diastolic;
              const x = getX(i, chartData.length);
              const ySys = getY(sysVal);
              const yDia = getY(diaVal);

              const isHovered = hoveredPoint === d;

              let dateLabel = '';
              if (aggMode === 'days') {
                dateLabel = d.shortDate;
              } else {
                const dt = formatRussianDateTime(d.timestamp, language);
                dateLabel = dt.dateStr;
              }

              return (
                <g key={i}>
                  {/* Підпис дати знизу */}
                  <text
                    x={x}
                    y={svgHeight - 12}
                    textAnchor="middle"
                    className="text-[10px] fill-slate-400 font-sans"
                  >
                    {dateLabel}
                  </text>

                  {/* Точка SYS */}
                  <circle
                    cx={x}
                    cy={ySys}
                    r={isHovered ? 6 : 4.5}
                    className="fill-rose-600 stroke-white stroke-2 cursor-pointer transition-all hover:scale-125"
                    onMouseEnter={() => setHoveredPoint(d)}
                    onMouseLeave={() => setHoveredPoint(null)}
                  />

                  {/* Точка DIA */}
                  <circle
                    cx={x}
                    cy={yDia}
                    r={isHovered ? 6 : 4.5}
                    className="fill-blue-600 stroke-white stroke-2 cursor-pointer transition-all hover:scale-125"
                    onMouseEnter={() => setHoveredPoint(d)}
                    onMouseLeave={() => setHoveredPoint(null)}
                  />

                  {/* Спливаюча плашка при наведенні */}
                  {isHovered && (
                    <g>
                      <rect
                        x={Math.max(10, Math.min(svgWidth - 140, x - 65))}
                        y={Math.max(10, ySys - 60)}
                        width="130"
                        height="52"
                        rx="8"
                        className="fill-slate-900/95 shadow-xl"
                      />
                      <text
                        x={Math.max(10, Math.min(svgWidth - 140, x - 65)) + 65}
                        y={Math.max(10, ySys - 60) + 18}
                        textAnchor="middle"
                        className="fill-white font-bold text-xs"
                      >
                        {sysVal} / {diaVal} {t.mmhg}
                      </text>
                      <text
                        x={Math.max(10, Math.min(svgWidth - 140, x - 65)) + 65}
                        y={Math.max(10, ySys - 60) + 36}
                        textAnchor="middle"
                        className="fill-slate-300 text-[10px]"
                      >
                        {aggMode === 'days'
                          ? `${d.dayLabel} (${d.totalReadings})`
                          : formatRussianDateTime(d.timestamp, language).fullStr}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </div>
  );
};
