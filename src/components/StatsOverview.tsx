import React, { useMemo } from 'react';
import {
  Heart,
  Activity,
  Sun,
  Moon,
  PieChart,
  ShieldCheck,
  AlertTriangle,
  AlertOctagon,
  ArrowDownCircle,
  TrendingUp,
} from 'lucide-react';
import { AppLanguage, BpReading, UserProfile } from '../types';
import { classifyBloodPressure } from '../utils/bloodPressureUtils';
import { getTranslation } from '../utils/translations';

interface StatsOverviewProps {
  readings: BpReading[];
  profile: UserProfile;
  language?: AppLanguage;
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({ readings, profile, language = 'uk' }) => {
  const t = getTranslation(language);

  const stats = useMemo(() => {
    if (readings.length === 0) return null;

    const total = readings.length;
    let sumSys = 0;
    let sumDia = 0;
    let sumPulse = 0;

    let morningReadings: BpReading[] = [];
    let eveningReadings: BpReading[] = [];

    let greenCount = 0;
    let yellowCount = 0;
    let redCount = 0;
    let blueCount = 0;

    let maxSys = -1;
    let maxReading: BpReading = readings[0];
    let minSys = 999;
    let minReading: BpReading = readings[0];

    readings.forEach((r) => {
      sumSys += r.systolic;
      sumDia += r.diastolic;
      sumPulse += r.pulse;

      if (r.timeOfDay === 'morning') morningReadings.push(r);
      if (r.timeOfDay === 'evening') eveningReadings.push(r);

      if (r.systolic > maxSys) {
        maxSys = r.systolic;
        maxReading = r;
      }
      if (r.systolic < minSys) {
        minSys = r.systolic;
        minReading = r;
      }

      const cat = classifyBloodPressure(r.systolic, r.diastolic, language);
      if (cat.color === 'green') greenCount++;
      else if (cat.color === 'yellow') yellowCount++;
      else if (cat.color === 'red') redCount++;
      else if (cat.color === 'blue') blueCount++;
    });

    const avgSys = Math.round(sumSys / total);
    const avgDia = Math.round(sumDia / total);
    const avgPulse = Math.round(sumPulse / total);

    const avgMorningSys = morningReadings.length
      ? Math.round(morningReadings.reduce((a, b) => a + b.systolic, 0) / morningReadings.length)
      : null;
    const avgMorningDia = morningReadings.length
      ? Math.round(morningReadings.reduce((a, b) => a + b.diastolic, 0) / morningReadings.length)
      : null;

    const avgEveningSys = eveningReadings.length
      ? Math.round(eveningReadings.reduce((a, b) => a + b.systolic, 0) / eveningReadings.length)
      : null;
    const avgEveningDia = eveningReadings.length
      ? Math.round(eveningReadings.reduce((a, b) => a + b.diastolic, 0) / eveningReadings.length)
      : null;

    return {
      total,
      avgSys,
      avgDia,
      avgPulse,
      pulsePressure: avgSys - avgDia,
      avgMorningSys,
      avgMorningDia,
      avgEveningSys,
      avgEveningDia,
      greenPct: Math.round((greenCount / total) * 100),
      yellowPct: Math.round((yellowCount / total) * 100),
      redPct: Math.round((redCount / total) * 100),
      bluePct: Math.round((blueCount / total) * 100),
      maxReading,
      minReading,
    };
  }, [readings, language]);

  if (!stats) return null;

  const avgCategory = classifyBloodPressure(stats.avgSys, stats.avgDia, language);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6" id="stats-overview-cards">
      {/* Картка 1: Середній тиск і пульс */}
      <div className="bg-white/70 dark:bg-slate-900/50 backdrop-blur-md rounded-2xl border border-slate-200/70 dark:border-white/10 shadow-xs p-4 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
            <span>{t.avgBp}</span>
            <Activity className="w-4 h-4 text-rose-500" />
          </div>
          <div className="flex items-baseline space-x-2 my-1">
            <span className="text-3xl font-black text-slate-900 dark:text-white">
              {stats.avgSys} / {stats.avgDia}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{t.mmhg}</span>
          </div>

          <div className="flex items-center space-x-2 mt-2">
            <span
              className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-lg border backdrop-blur-xs shadow-2xs ${
                avgCategory.color === 'red'
                  ? 'bg-rose-500/15 border-rose-500/30 text-rose-700 dark:text-rose-300'
                  : avgCategory.color === 'yellow'
                  ? 'bg-amber-500/15 border-amber-500/30 text-amber-700 dark:text-amber-300'
                  : avgCategory.color === 'blue'
                  ? 'bg-sky-500/15 border-sky-500/30 text-sky-700 dark:text-sky-300'
                  : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
              }`}
            >
              {avgCategory.badge}
            </span>
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">{avgCategory.title}</span>
          </div>
        </div>

        <div className="pt-3 mt-3 border-t border-slate-200/60 dark:border-white/10 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center">
            <Heart className="w-3.5 h-3.5 text-rose-500 mr-1" />
            <span>{t.avgPulse}: <strong className="text-slate-800 dark:text-slate-200">{stats.avgPulse}</strong> {t.bpm}</span>
          </div>
          <div>
            <span>{t.pulseLabel}: <strong className="text-slate-800 dark:text-slate-200">{stats.pulsePressure}</strong></span>
          </div>
        </div>
      </div>

      {/* Картка 2: Порівняння Ранок vs Вечір */}
      <div className="bg-white/70 dark:bg-slate-900/50 backdrop-blur-md rounded-2xl border border-slate-200/70 dark:border-white/10 shadow-xs p-4 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
            <span>{t.morningVsEvening}</span>
            <Sun className="w-4 h-4 text-amber-500" />
          </div>

          <div className="space-y-2.5">
            {/* Ранок */}
            <div className="flex items-center justify-between bg-amber-500/10 dark:bg-amber-400/10 border border-amber-500/25 dark:border-amber-400/20 rounded-xl p-2.5 shadow-2xs backdrop-blur-xs">
              <div className="flex items-center space-x-2">
                <Sun className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span className="text-xs font-semibold text-amber-950 dark:text-amber-200">{t.morning}:</span>
              </div>
              <span className="text-sm font-black text-amber-950 dark:text-amber-100">
                {stats.avgMorningSys && stats.avgMorningDia
                  ? `${stats.avgMorningSys} / ${stats.avgMorningDia}`
                  : '—'}
              </span>
            </div>

            {/* Вечір */}
            <div className="flex items-center justify-between bg-indigo-500/10 dark:bg-indigo-400/10 border border-indigo-500/25 dark:border-indigo-400/20 rounded-xl p-2.5 shadow-2xs backdrop-blur-xs">
              <div className="flex items-center space-x-2">
                <Moon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span className="text-xs font-semibold text-indigo-950 dark:text-indigo-200">{t.evening}:</span>
              </div>
              <span className="text-sm font-black text-indigo-950 dark:text-indigo-100">
                {stats.avgEveningSys && stats.avgEveningDia
                  ? `${stats.avgEveningSys} / ${stats.avgEveningDia}`
                  : '—'}
              </span>
            </div>
          </div>
        </div>

        <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-2">
          {t.appName} — {profile.name}
        </p>
      </div>

      {/* Картка 3: Розподіл за зонами */}
      <div className="bg-white/70 dark:bg-slate-900/50 backdrop-blur-md rounded-2xl border border-slate-200/70 dark:border-white/10 shadow-xs p-4 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
            <span>{t.filterLevel}</span>
            <PieChart className="w-4 h-4 text-slate-400" />
          </div>

          {/* Прогрес-бар із кольорових сегментів */}
          <div className="w-full h-3.5 bg-slate-200/60 dark:bg-white/10 rounded-full overflow-hidden flex mb-3 shadow-inner backdrop-blur-xs">
            {stats.greenPct > 0 && (
              <div
                style={{ width: `${stats.greenPct}%` }}
                className="bg-emerald-500/90 h-full"
                title={`${t.zoneNormal}: ${stats.greenPct}%`}
              />
            )}
            {stats.yellowPct > 0 && (
              <div
                style={{ width: `${stats.yellowPct}%` }}
                className="bg-amber-500/90 h-full"
                title={`${t.zonePrehypertension}: ${stats.yellowPct}%`}
              />
            )}
            {stats.redPct > 0 && (
              <div
                style={{ width: `${stats.redPct}%` }}
                className="bg-rose-500/90 h-full"
                title={`${t.zoneHypertension}: ${stats.redPct}%`}
              />
            )}
            {stats.bluePct > 0 && (
              <div
                style={{ width: `${stats.bluePct}%` }}
                className="bg-sky-500/90 h-full"
                title={`${t.zoneHypotension}: ${stats.bluePct}%`}
              />
            )}
          </div>

          {/* Легенда з відсотками */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 mr-1.5 shrink-0" />
              <span className="text-slate-600 dark:text-slate-400">{t.zoneNormal}:</span>
              <strong className="text-slate-900 dark:text-slate-100 ml-auto">{stats.greenPct}%</strong>
            </div>
            <div className="flex items-center">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 mr-1.5 shrink-0" />
              <span className="text-slate-600 dark:text-slate-400">{t.zonePrehypertension}:</span>
              <strong className="text-slate-900 dark:text-slate-100 ml-auto">{stats.yellowPct}%</strong>
            </div>
            <div className="flex items-center">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 mr-1.5 shrink-0" />
              <span className="text-slate-600 dark:text-slate-400">{t.zoneHypertension}:</span>
              <strong className="text-slate-900 dark:text-slate-100 ml-auto">{stats.redPct}%</strong>
            </div>
            <div className="flex items-center">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-500 mr-1.5 shrink-0" />
              <span className="text-slate-600 dark:text-slate-400">{t.zoneHypotension}:</span>
              <strong className="text-slate-900 dark:text-slate-100 ml-auto">{stats.bluePct}%</strong>
            </div>
          </div>
        </div>

        <div className="pt-2 mt-2 border-t border-slate-200/60 dark:border-white/10 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>{t.maxBp}: <strong className="text-rose-600 dark:text-rose-400">{stats.maxReading.systolic}/{stats.maxReading.diastolic}</strong></span>
          <span>{t.minBp}: <strong className="text-sky-600 dark:text-sky-400">{stats.minReading.systolic}/{stats.minReading.diastolic}</strong></span>
        </div>
      </div>
    </div>
  );
};
