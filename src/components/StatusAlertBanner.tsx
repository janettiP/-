import React from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  PhoneCall,
  Pill,
  ArrowDownCircle,
  Clock,
  Sparkles,
  User,
  Stethoscope,
} from 'lucide-react';
import { AppLanguage, BpReading, UserProfile } from '../types';
import { classifyBloodPressure, formatRussianDateTime } from '../utils/bloodPressureUtils';
import { getTranslation } from '../utils/translations';

interface StatusAlertBannerProps {
  latestReading: BpReading | null;
  profile: UserProfile;
  onOpenAddReading: () => void;
  onOpenMedications: () => void;
  onOpenAdvice?: () => void;
  language?: AppLanguage;
}

export const StatusAlertBanner: React.FC<StatusAlertBannerProps> = ({
  latestReading,
  profile,
  onOpenAddReading,
  onOpenMedications,
  onOpenAdvice,
  language = 'uk',
}) => {
  const t = getTranslation(language);

  if (!latestReading) {
    return (
      <div className="bg-white/70 dark:bg-slate-900/50 backdrop-blur-md border border-slate-200/70 dark:border-white/10 rounded-2xl p-5 mb-6 text-slate-800 dark:text-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-rose-500/10 dark:bg-rose-500/20 rounded-2xl text-rose-600 dark:text-rose-400">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {t.appName}, {profile.name}!
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {t.appSubtitle}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {onOpenAdvice && (
            <button
              onClick={onOpenAdvice}
              className="bg-white/80 dark:bg-white/10 border border-slate-200/80 dark:border-white/10 text-slate-800 dark:text-slate-200 hover:bg-white dark:hover:bg-white/20 text-sm font-bold px-4 py-2 rounded-xl transition-colors shadow-2xs whitespace-nowrap inline-flex items-center cursor-pointer backdrop-blur-xs"
            >
              <Stethoscope className="w-4 h-4 mr-1.5 text-rose-500" />
              {t.navAdvice}
            </button>
          )}
          <button
            onClick={onOpenAddReading}
            className="bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold px-4 py-2 rounded-xl transition-colors shadow-xs whitespace-nowrap cursor-pointer"
          >
            + {t.quickAddBtn}
          </button>
        </div>
      </div>
    );
  }

  const status = classifyBloodPressure(latestReading.systolic, latestReading.diastolic, language);
  const timeInfo = formatRussianDateTime(latestReading.timestamp, language);

  // Конфігурація банера за кольором
  if (status.color === 'red') {
    return (
      <div
        id="status-banner-red"
        className="bg-white/70 dark:bg-slate-900/50 backdrop-blur-md border border-rose-500/40 dark:border-rose-500/30 rounded-2xl p-5 mb-6 shadow-xs"
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start space-x-3">
            <div className="p-2.5 bg-rose-500/15 text-rose-600 dark:text-rose-400 rounded-xl shrink-0 mt-0.5 border border-rose-500/20">
              <AlertOctagon className="w-7 h-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="bg-rose-500/80 text-white font-extrabold text-xs px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  {status.badge}
                </span>
                <span className="text-xs text-rose-800 dark:text-rose-300 font-medium">
                  {timeInfo.relativeStr}
                </span>
              </div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">
                {latestReading.systolic} / {latestReading.diastolic} {t.mmhg} ({t.pulseShort}: {latestReading.pulse} {t.bpm})
              </h2>
              <p className="text-sm text-rose-800 dark:text-rose-200 font-semibold mt-1">
                {status.title}: {status.subtitle}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 max-w-3xl leading-relaxed">
                {status.advice}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 lg:flex-col shrink-0 items-start lg:items-stretch">
            <a
              href="tel:103"
              className="inline-flex items-center justify-center bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl shadow-md transition-colors"
            >
              <PhoneCall className="w-4 h-4 mr-2" />
              103
            </a>
            {onOpenAdvice && (
              <button
                type="button"
                onClick={onOpenAdvice}
                className="inline-flex items-center justify-center bg-white/80 dark:bg-white/10 border border-rose-300/60 dark:border-rose-500/30 text-rose-900 dark:text-rose-200 hover:bg-white dark:hover:bg-white/20 text-xs font-bold px-3 py-2 rounded-xl transition-colors shadow-2xs cursor-pointer backdrop-blur-xs"
              >
                <Stethoscope className="w-4 h-4 mr-1.5 text-rose-600 dark:text-rose-400" />
                {t.navAdvice}
              </button>
            )}
            <div
              className="inline-flex items-center justify-center bg-white/60 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 text-slate-700 dark:text-slate-300 text-xs font-bold px-3.5 py-2 rounded-xl shadow-2xs backdrop-blur-xs"
            >
              <User className="w-4 h-4 mr-1.5 text-rose-500" />
              {profile.name}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (status.color === 'yellow') {
    return (
      <div
        id="status-banner-yellow"
        className="bg-white/70 dark:bg-slate-900/50 backdrop-blur-md border border-amber-500/40 dark:border-amber-500/30 rounded-2xl p-5 mb-6 shadow-xs"
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start space-x-3">
            <div className="p-2.5 bg-amber-500/15 text-amber-600 dark:text-amber-400 rounded-xl shrink-0 mt-0.5 border border-amber-500/20">
              <Pill className="w-7 h-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="bg-amber-500/80 text-white font-extrabold text-xs px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  {status.badge}
                </span>
                <span className="text-xs text-amber-800 dark:text-amber-300 font-medium">
                  {timeInfo.relativeStr}
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {latestReading.systolic} / {latestReading.diastolic} {t.mmhg} ({t.pulseShort}: {latestReading.pulse})
              </h2>
              <p className="text-sm text-amber-800 dark:text-amber-200 font-semibold mt-1">
                {status.title} — {status.subtitle}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 max-w-3xl leading-relaxed">
                {status.actionRequired}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 lg:flex-col shrink-0">
            {onOpenAdvice ? (
              <button
                type="button"
                onClick={onOpenAdvice}
                className="inline-flex items-center justify-center bg-amber-600 hover:bg-amber-700 text-white text-sm font-bold px-4 py-2 rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <Stethoscope className="w-4 h-4 mr-2" />
                {t.navAdvice}
              </button>
            ) : (
              <button
                onClick={onOpenMedications}
                className="inline-flex items-center justify-center bg-amber-600 hover:bg-amber-700 text-white text-sm font-bold px-4 py-2 rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <Pill className="w-4 h-4 mr-2" />
                {t.tabMedications}
              </button>
            )}
            <button
              onClick={onOpenAddReading}
              className="inline-flex items-center justify-center bg-white/80 dark:bg-white/10 border border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-white/20 text-xs font-semibold px-3 py-2 rounded-xl transition-colors backdrop-blur-xs cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5 mr-1.5" />
              + {t.quickAddBtn}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (status.color === 'blue') {
    return (
      <div
        id="status-banner-blue"
        className="bg-white/70 dark:bg-slate-900/50 backdrop-blur-md border border-sky-500/40 dark:border-sky-500/30 rounded-2xl p-5 mb-6 shadow-xs"
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start space-x-3">
            <div className="p-2.5 bg-sky-500/15 text-sky-600 dark:text-sky-400 rounded-xl shrink-0 mt-0.5 border border-sky-500/20">
              <ArrowDownCircle className="w-7 h-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="bg-sky-500/80 text-white font-extrabold text-xs px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  {status.badge}
                </span>
                <span className="text-xs text-sky-800 dark:text-sky-300 font-medium">
                  {timeInfo.relativeStr}
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {latestReading.systolic} / {latestReading.diastolic} {t.mmhg} ({t.pulseShort}: {latestReading.pulse})
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 max-w-3xl leading-relaxed">
                {status.advice}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            {onOpenAdvice && (
              <button
                type="button"
                onClick={onOpenAdvice}
                className="bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition-colors inline-flex items-center cursor-pointer shadow-xs"
              >
                <Stethoscope className="w-3.5 h-3.5 mr-1.5" />
                {t.navAdvice}
              </button>
            )}
            <button
              onClick={onOpenAddReading}
              className="bg-white/80 dark:bg-white/10 border border-slate-200/80 dark:border-white/10 hover:bg-white dark:hover:bg-white/20 text-slate-700 dark:text-slate-200 text-xs font-bold px-3 py-2 rounded-xl transition-colors backdrop-blur-xs cursor-pointer"
            >
              + {t.quickAddBtn}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Зелений (Норма)
  return (
    <div
      id="status-banner-green"
      className="bg-white/70 dark:bg-slate-900/50 backdrop-blur-md border border-emerald-500/40 dark:border-emerald-500/30 rounded-2xl p-5 mb-6 shadow-xs"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-start space-x-3">
          <div className="p-2.5 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 rounded-xl shrink-0 mt-0.5 border border-emerald-500/20">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="bg-emerald-500/80 text-white font-extrabold text-xs px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                {status.badge}
              </span>
              <span className="text-xs text-emerald-800 dark:text-emerald-300 font-medium">
                {timeInfo.relativeStr}
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {latestReading.systolic} / {latestReading.diastolic} {t.mmhg} ({t.pulseShort}: {latestReading.pulse})
            </h2>
            <p className="text-sm text-emerald-800 dark:text-emerald-200 font-semibold mt-1">
              {status.title} — {status.subtitle}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 max-w-3xl leading-relaxed">
              {status.advice}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          {onOpenAdvice && (
            <button
              type="button"
              onClick={onOpenAdvice}
              className="inline-flex items-center bg-white/80 dark:bg-white/10 border border-slate-200/80 dark:border-white/10 hover:bg-white dark:hover:bg-white/20 text-slate-700 dark:text-slate-200 text-xs font-bold px-3.5 py-2 rounded-xl transition-colors shadow-2xs backdrop-blur-xs cursor-pointer"
            >
              <Stethoscope className="w-3.5 h-3.5 mr-1.5 text-emerald-600 dark:text-emerald-400" />
              {t.navAdvice}
            </button>
          )}
          <button
            onClick={onOpenAddReading}
            className="inline-flex items-center bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition-colors shadow-2xs cursor-pointer"
          >
            + {t.quickAddBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
