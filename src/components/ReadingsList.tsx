import React, { useState, useMemo } from 'react';
import {
  Calendar,
  Clock,
  Pill,
  Heart,
  Edit2,
  Trash2,
  Search,
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Plus,
  Activity,
  Layers,
  ChevronDown,
  ChevronUp,
  CalendarDays,
  CalendarRange,
  TrendingDown,
  TrendingUp,
  Minus,
  Sun,
  Moon,
} from 'lucide-react';
import { AppLanguage, BpReading, StatusColor, UserProfile } from '../types';
import {
  classifyBloodPressure,
  classifyPulse,
  formatRussianDateTime,
  getTimeOfDayLabel,
} from '../utils/bloodPressureUtils';
import {
  groupReadingsByDay,
  groupReadingsByWeek,
} from '../utils/dayWeekUtils';
import { getTranslation } from '../utils/translations';

interface ReadingsListProps {
  readings: BpReading[];
  profile: UserProfile;
  language?: AppLanguage;
  onEditReading: (reading: BpReading) => void;
  onDeleteReading: (id: string) => void;
  onOpenAddReading: () => void;
}

type ViewTab = 'days' | 'weeks' | 'all';

export const ReadingsList: React.FC<ReadingsListProps> = ({
  readings,
  profile,
  language = 'uk',
  onEditReading,
  onDeleteReading,
  onOpenAddReading,
}) => {
  const t = getTranslation(language);
  const [activeTab, setActiveTab] = useState<ViewTab>('days');
  const [expandedDays, setExpandedDays] = useState<Record<string, boolean>>({});
  const [expandedWeeks, setExpandedWeeks] = useState<Record<string, boolean>>({});

  // Filters for detailed list
  const [filterPeriod, setFilterPeriod] = useState<'all' | '7d' | '30d' | 'today'>('all');
  const [filterColor, setFilterColor] = useState<'all' | StatusColor>('all');
  const [filterTimeOfDay, setFilterTimeOfDay] = useState<
    'all' | 'morning' | 'day' | 'evening' | 'night'
  >('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Groupings by day and week with language awareness
  const dayGroups = useMemo(() => groupReadingsByDay(readings, language), [readings, language]);
  const weekGroups = useMemo(() => groupReadingsByWeek(readings, language), [readings, language]);

  // Filtered detailed list
  const filteredReadings = useMemo(() => {
    const now = new Date();
    return readings
      .filter((r) => {
        // Period check
        const rDate = new Date(r.timestamp);
        if (filterPeriod === 'today') {
          if (rDate.toDateString() !== now.toDateString()) return false;
        } else if (filterPeriod === '7d') {
          const diffDays = (now.getTime() - rDate.getTime()) / (1000 * 3600 * 24);
          if (diffDays > 7) return false;
        } else if (filterPeriod === '30d') {
          const diffDays = (now.getTime() - rDate.getTime()) / (1000 * 3600 * 24);
          if (diffDays > 30) return false;
        }

        // Color/status check
        if (filterColor !== 'all') {
          const cat = classifyBloodPressure(r.systolic, r.diastolic, language);
          if (cat.color !== filterColor) return false;
        }

        // Time of day check
        if (filterTimeOfDay !== 'all') {
          if (r.timeOfDay !== filterTimeOfDay) return false;
        }

        // Search in notes, symptoms, meds
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchNote = (r.notes || '').toLowerCase().includes(q);
          const matchSym = r.symptoms.some((s) => s.toLowerCase().includes(q));
          const matchMeds = (r.medicationsTaken || []).some((m) => m.toLowerCase().includes(q));
          if (!matchNote && !matchSym && !matchMeds) return false;
        }

        return true;
      })
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [readings, filterPeriod, filterColor, filterTimeOfDay, searchQuery, language]);

  const toggleDayExpanded = (dateKey: string) => {
    setExpandedDays((prev) => ({ ...prev, [dateKey]: !prev[dateKey] }));
  };

  const toggleWeekExpanded = (weekKey: string) => {
    setExpandedWeeks((prev) => ({ ...prev, [weekKey]: !prev[weekKey] }));
  };

  return (
    <div
      className="bg-white/70 dark:bg-slate-900/50 backdrop-blur-md rounded-2xl border border-slate-200/70 dark:border-white/10 shadow-xs overflow-hidden transition-colors"
      id="readings-list-section"
    >
      {/* Header & View Tabs */}
      <div className="p-4 sm:p-5 border-b border-slate-200/70 dark:border-white/10 bg-white/40 dark:bg-white/5 backdrop-blur-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center">
                <Activity className="w-5 h-5 text-rose-500 mr-2 shrink-0" />
                {t.journalTitle}
              </h3>
              <span className="bg-rose-500/15 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-semibold px-2.5 py-0.5 rounded-full backdrop-blur-xs">
                👤 {profile.name}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.journalSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenAddReading}
            className="inline-flex items-center self-start sm:self-auto bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition-colors shadow-2xs cursor-pointer"
          >
            <Plus className="w-4 h-4 mr-1 stroke-[3]" />
            {t.quickAddTitle}
          </button>
        </div>

        {/* Tab Selector: Days / Weeks / All */}
        <div className="flex items-center space-x-1 sm:space-x-2 bg-white/60 dark:bg-white/5 p-1 rounded-xl max-w-md border border-slate-200/60 dark:border-white/10 backdrop-blur-xs">
          <button
            type="button"
            onClick={() => setActiveTab('days')}
            className={`flex-1 flex items-center justify-center space-x-1.5 py-2 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'days'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <CalendarDays className="w-4 h-4 text-rose-500" />
            <span>{t.tabByDays} ({dayGroups.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('weeks')}
            className={`flex-1 flex items-center justify-center space-x-1.5 py-2 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'weeks'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <CalendarRange className="w-4 h-4 text-indigo-500" />
            <span>{t.tabByWeeks} ({weekGroups.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`flex-1 flex items-center justify-center space-x-1.5 py-2 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'all'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4 text-slate-600 dark:text-slate-400" />
            <span>{t.tabAllReadings} ({readings.length})</span>
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="p-4 sm:p-5">
        {readings.length === 0 ? (
          <div className="text-center py-12 px-4">
            <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-3">
              <Layers className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">{t.noReadingsYet}</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-1 mb-4">
              {t.addFirstReading}
            </p>
            <button
              onClick={onOpenAddReading}
              className="inline-flex items-center bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              {t.quickAddTitle}
            </button>
          </div>
        ) : activeTab === 'days' ? (
          /* =================== VIEW: BY DAYS =================== */
          <div className="space-y-3.5">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pb-1">
              <span>{t.daysSummary}</span>
              <span>{t.totalDaysCount}: <strong>{dayGroups.length}</strong></span>
            </div>

            {dayGroups.map((day) => {
              const isExpanded = !!expandedDays[day.dateKey];
              const isRed = day.dominantColor === 'red';
              const isYellow = day.dominantColor === 'yellow';
              const isBlue = day.dominantColor === 'blue';

              return (
                <div
                  key={day.dateKey}
                  className={`rounded-2xl border transition-all backdrop-blur-xs ${
                    isRed
                      ? 'bg-rose-50/70 dark:bg-red-950/30 border-red-200/90 dark:border-red-900/60 shadow-2xs'
                      : isYellow
                      ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200/90 dark:border-amber-900/60 shadow-2xs'
                      : isBlue
                      ? 'bg-sky-50/70 dark:bg-sky-950/30 border-sky-200/90 dark:border-sky-900/60 shadow-2xs'
                      : 'bg-white/75 dark:bg-slate-800/70 border-slate-200/90 dark:border-slate-700 shadow-2xs hover:bg-white/90'
                  }`}
                >
                  {/* Day Summary Row */}
                  <div
                    onClick={() => toggleDayExpanded(day.dateKey)}
                    className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 cursor-pointer hover:bg-white/60 dark:hover:bg-slate-800/90 rounded-2xl transition-colors"
                  >
                    {/* Left: Date and Day Status */}
                    <div className="flex items-start sm:items-center space-x-3">
                      <div
                        className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center shrink-0 font-bold shadow-2xs ${
                          isRed
                            ? 'bg-gradient-to-br from-red-500 to-rose-600 text-white'
                            : isYellow
                            ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white'
                            : isBlue
                            ? 'bg-gradient-to-br from-sky-500 to-blue-600 text-white'
                            : 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white'
                        }`}
                      >
                        <Calendar className="w-4 h-4 mb-0.5" />
                        <span className="text-[10px] leading-none uppercase">{day.shortDate}</span>
                      </div>

                      <div>
                        <div className="flex items-center space-x-2">
                          <h4 className="font-bold text-sm text-slate-900 dark:text-white">{day.dayLabel}</h4>
                          <span
                            className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md ${
                              isRed
                                ? 'bg-red-100 dark:bg-red-950 text-red-800 dark:text-red-300'
                                : isYellow
                                ? 'bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300'
                                : isBlue
                                ? 'bg-sky-100 dark:bg-sky-950 text-sky-900 dark:text-sky-300'
                                : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-300'
                            }`}
                          >
                            {day.statusBadge}
                          </span>
                        </div>
                        <div className="flex items-center space-x-3 text-xs text-slate-500 dark:text-slate-400 mt-1">
                          <span>
                            {t.readingsCount}: <strong>{day.totalReadings}</strong>
                          </span>
                          {day.medsTakenCount > 0 && (
                            <span className="flex items-center text-amber-700 dark:text-amber-400 font-semibold bg-amber-100/70 dark:bg-amber-950/60 px-1.5 py-0.5 rounded text-[11px]">
                              <Pill className="w-3 h-3 mr-1" />
                              {t.medsTakenShort} ({day.medsTakenCount})
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right: Daily Average, Morning/Evening */}
                    <div className="flex items-center justify-between md:justify-end space-x-4">
                      {/* Morning / Evening Average */}
                      <div className="hidden sm:flex flex-col text-right text-[11px] text-slate-600 dark:text-slate-400 space-y-0.5 border-r border-slate-200 dark:border-slate-700 pr-4">
                        {day.morningAvgSys ? (
                          <div className="flex items-center space-x-1">
                            <Sun className="w-3 h-3 text-amber-500" />
                            <span>{t.morningAvg}: <strong>{day.morningAvgSys}/{day.morningAvgDia}</strong></span>
                          </div>
                        ) : null}
                        {day.eveningAvgSys ? (
                          <div className="flex items-center space-x-1">
                            <Moon className="w-3 h-3 text-indigo-500" />
                            <span>{t.eveningAvg}: <strong>{day.eveningAvgSys}/{day.eveningAvgDia}</strong></span>
                          </div>
                        ) : null}
                      </div>

                      {/* Daily Average */}
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 font-semibold block uppercase">
                          {t.averageBp}
                        </span>
                        <div className="flex items-baseline space-x-1">
                          <span className="text-xl font-black text-slate-900 dark:text-white">
                            {day.avgSys} / {day.avgDia}
                          </span>
                          <span className="text-xs text-slate-500 font-semibold">{t.mmhg}</span>
                        </div>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">{t.pulseShort}: {day.avgPulse} {t.bpm}</span>
                      </div>

                      {/* Expand Toggle Chevron */}
                      <div className="p-1 rounded-lg bg-slate-100/90 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Expanded Readings List for this Day */}
                  {isExpanded && (
                    <div className="border-t border-slate-200/80 dark:border-slate-700 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xs p-4 space-y-2.5 rounded-b-2xl">
                      <div className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2 flex items-center justify-between">
                        <span>{day.dayLabel}:</span>
                        <span className="text-slate-400 font-normal">{t.editBtn}</span>
                      </div>

                      {day.readings.map((r) => {
                        const status = classifyBloodPressure(r.systolic, r.diastolic, language);
                        const dt = formatRussianDateTime(r.timestamp, language);

                        return (
                          <div
                            key={r.id}
                            className="bg-white/85 dark:bg-slate-800/85 backdrop-blur-xs p-3 rounded-xl border border-slate-200/80 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-2xs hover:bg-white dark:hover:bg-slate-800 transition-all"
                          >
                            <div className="flex items-center space-x-3">
                              <div
                                className={`w-2.5 h-2.5 rounded-full ${
                                  status.color === 'red'
                                    ? 'bg-red-600'
                                    : status.color === 'yellow'
                                    ? 'bg-amber-500'
                                    : status.color === 'blue'
                                    ? 'bg-sky-500'
                                    : 'bg-emerald-500'
                                }`}
                              />
                              <div>
                                <div className="flex items-center space-x-2">
                                  <span className="text-base font-black text-slate-900 dark:text-white">
                                    {r.systolic} / {r.diastolic}
                                  </span>
                                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                                    {t.pulseShort}: {r.pulse}
                                  </span>
                                  <span
                                    className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                                      status.color === 'red'
                                        ? 'bg-red-600 text-white'
                                        : status.color === 'yellow'
                                        ? 'bg-amber-500 text-white'
                                        : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                                    }`}
                                  >
                                    {status.badge}
                                  </span>
                                </div>
                                <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                  <span>🕒 {dt.timeStr} ({getTimeOfDayLabel(r.timeOfDay, language)})</span>
                                  <span>• {t.handLabel}: {r.hand === 'left' ? t.handLeft : t.handRight}</span>
                                  {r.takenMedication && (
                                    <span className="text-amber-800 dark:text-amber-300 font-semibold bg-amber-50 dark:bg-amber-950/50 px-1.5 py-0.2 rounded border border-amber-200 dark:border-amber-900">
                                      💊 {t.medsYes}
                                    </span>
                                  )}
                                  {r.symptoms.length > 0 && (
                                    <span className="text-slate-700 dark:text-slate-300">[{r.symptoms.join(', ')}]</span>
                                  )}
                                  {r.notes && <span className="italic">«{r.notes}»</span>}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center space-x-1 self-end sm:self-auto">
                              <button
                                onClick={() => onEditReading(r)}
                                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                                title={t.editBtn}
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => {
                                  if (window.confirm(t.deleteConfirm || 'Delete reading?')) {
                                    onDeleteReading(r.id);
                                  }
                                }}
                                className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950 cursor-pointer"
                                title={t.deleteBtn}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : activeTab === 'weeks' ? (
          /* =================== VIEW: BY WEEKS =================== */
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pb-1">
              <span>{t.weeksSummary}</span>
              <span>{t.totalWeeksCount}: <strong>{weekGroups.length}</strong></span>
            </div>

            {weekGroups.map((week) => {
              const isExpanded = !!expandedWeeks[week.weekKey];
              const isRed = week.dominantColor === 'red';
              const isYellow = week.dominantColor === 'yellow';

              return (
                <div
                  key={week.weekKey}
                  className={`rounded-2xl border transition-all backdrop-blur-xs ${
                    week.isCurrentWeek
                      ? 'bg-indigo-50/70 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800/80 shadow-xs ring-1 ring-indigo-200 dark:ring-indigo-800'
                      : isRed
                      ? 'bg-rose-50/70 dark:bg-red-950/30 border-red-200 dark:border-red-900/60 shadow-2xs'
                      : isYellow
                      ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/60 shadow-2xs'
                      : 'bg-white/75 dark:bg-slate-800/70 border-slate-200/90 dark:border-slate-700 shadow-2xs hover:bg-white/90'
                  }`}
                >
                  {/* Week Card Header */}
                  <div
                    onClick={() => toggleWeekExpanded(week.weekKey)}
                    className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 cursor-pointer hover:bg-white/60 dark:hover:bg-slate-800/90 rounded-2xl transition-colors"
                  >
                    {/* Left: Week title, status & stats */}
                    <div className="flex items-start space-x-3.5">
                      <div
                        className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 font-bold shadow-2xs ${
                          week.isCurrentWeek
                            ? 'bg-gradient-to-br from-indigo-500 to-indigo-700 text-white shadow-xs'
                            : 'bg-gradient-to-br from-indigo-500 via-indigo-600 to-sky-600 text-white'
                        }`}
                      >
                        <CalendarRange className="w-5 h-5" />
                      </div>

                      <div>
                        <div className="flex items-center space-x-2">
                          <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                            {week.weekLabel}
                          </h4>
                          {week.isCurrentWeek && (
                            <span className="bg-indigo-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase">
                              {language === 'en' ? 'Current' : language === 'ru' ? 'Текущая' : 'Поточний'}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1">
                          <span>
                            {t.readingsCount}: <strong>{week.totalReadings}</strong>
                          </span>
                          <span>•</span>
                          <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                            {week.normalPercent}% {t.normalShare}
                          </span>
                          <span>•</span>
                          <span>{t.rangeMinMax}: <strong>{week.maxSys}</strong> / <strong>{week.minSys}</strong></span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Week Averages */}
                    <div className="flex items-center justify-between lg:justify-end space-x-4 sm:space-x-6">
                      {/* Difference with previous week */}
                      {week.diffFromPrevSys !== undefined && (
                        <div className="text-right">
                          <span className="text-[10px] text-slate-400 font-semibold block uppercase">
                            {language === 'en' ? 'vs Last Week' : language === 'ru' ? 'К прошлой неделе' : 'До минулого тижня'}
                          </span>
                          <div
                            className={`flex items-center space-x-1 text-xs font-bold ${
                              week.diffFromPrevSys > 3
                                ? 'text-red-600 dark:text-red-400'
                                : week.diffFromPrevSys < -3
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {week.diffFromPrevSys > 3 ? (
                              <TrendingUp className="w-3.5 h-3.5" />
                            ) : week.diffFromPrevSys < -3 ? (
                              <TrendingDown className="w-3.5 h-3.5" />
                            ) : (
                              <Minus className="w-3.5 h-3.5" />
                            )}
                            <span>
                              {week.diffFromPrevSys > 0 ? `+${week.diffFromPrevSys}` : week.diffFromPrevSys} {t.mmhg}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Morning / Evening Average */}
                      <div className="hidden sm:flex flex-col text-right text-[11px] text-slate-600 dark:text-slate-400 space-y-0.5 border-r border-slate-200 dark:border-slate-700 pr-4">
                        {week.morningAvgSys ? (
                          <span className="flex items-center justify-end space-x-1">
                            <Sun className="w-3 h-3 text-amber-500" />
                            <span>{t.morningAvg}: <strong>{week.morningAvgSys}/{week.morningAvgDia}</strong></span>
                          </span>
                        ) : null}
                        {week.eveningAvgSys ? (
                          <span className="flex items-center justify-end space-x-1">
                            <Moon className="w-3 h-3 text-indigo-500" />
                            <span>{t.eveningAvg}: <strong>{week.eveningAvgSys}/{week.eveningAvgDia}</strong></span>
                          </span>
                        ) : null}
                      </div>

                      {/* Week Average */}
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 font-semibold block uppercase">
                          {t.averageBp}
                        </span>
                        <div className="flex items-baseline space-x-1">
                          <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                            {week.avgSys} / {week.avgDia}
                          </span>
                          <span className="text-xs text-slate-500 font-semibold">{t.mmhg}</span>
                        </div>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">{t.pulseShort}: {week.avgPulse} {t.bpm}</span>
                      </div>

                      {/* Expand Chevron */}
                      <div className="p-1.5 rounded-lg bg-slate-100/90 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Expanded Days Grid of this Week */}
                  {isExpanded && (
                    <div className="border-t border-slate-200/80 dark:border-slate-700 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xs p-4 space-y-2 rounded-b-2xl">
                      <div className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                        {week.rangeLabel}:
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {week.dayGroups.map((dg) => (
                          <div
                            key={dg.dateKey}
                            className="bg-white/85 dark:bg-slate-800/85 backdrop-blur-xs p-3 rounded-xl border border-slate-200/80 dark:border-slate-700 flex items-center justify-between text-xs shadow-2xs hover:bg-white dark:hover:bg-slate-800 transition-all"
                          >
                            <div>
                              <span className="font-bold text-slate-800 dark:text-slate-200 block">{dg.dayLabel}</span>
                              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                {dg.totalReadings} {t.readingsCount.toLowerCase()}
                                {dg.medsTakenCount > 0 ? ` • 💊` : ''}
                              </span>
                            </div>
                            <div className="text-right">
                              <span className="font-black text-sm text-slate-900 dark:text-white block">
                                {dg.avgSys} / {dg.avgDia}
                              </span>
                              <span className="text-[10px] text-slate-400">
                                {t.pulseShort}: {dg.avgPulse}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          /* =================== VIEW: ALL READINGS =================== */
          <div className="space-y-4">
            {/* Filters Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 p-3.5 bg-white/60 dark:bg-white/5 backdrop-blur-xs rounded-xl border border-slate-200/60 dark:border-white/10">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  {t.filterPeriod}:
                </label>
                <select
                  value={filterPeriod}
                  onChange={(e) => setFilterPeriod(e.target.value as any)}
                  className="w-full bg-white/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-white/10 text-xs text-slate-800 dark:text-slate-100 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-rose-500"
                >
                  <option value="all">{t.filterAllTime}</option>
                  <option value="today">{t.filterToday}</option>
                  <option value="7d">{t.filter7Days}</option>
                  <option value="30d">{t.filter30Days}</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  {t.filterStatus}:
                </label>
                <select
                  value={filterColor}
                  onChange={(e) => setFilterColor(e.target.value as any)}
                  className="w-full bg-white/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-white/10 text-xs text-slate-800 dark:text-slate-100 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-rose-500"
                >
                  <option value="all">{t.filterAllStatuses}</option>
                  <option value="green">🟢 {t.catNormal}</option>
                  <option value="yellow">🟡 {t.catHighNormal}</option>
                  <option value="red">🔴 {t.catHypertension1}</option>
                  <option value="blue">🔵 {t.catHypotension}</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  {t.filterTime}:
                </label>
                <select
                  value={filterTimeOfDay}
                  onChange={(e) => setFilterTimeOfDay(e.target.value as any)}
                  className="w-full bg-white/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-white/10 text-xs text-slate-800 dark:text-slate-100 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-rose-500"
                >
                  <option value="all">{t.filterAllTimes}</option>
                  <option value="morning">🌅 {t.timeMorning}</option>
                  <option value="day">☀️ {t.timeDay}</option>
                  <option value="evening">🌇 {t.timeEvening}</option>
                  <option value="night">🌙 {t.timeNight}</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  {t.searchPlaceholder}:
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder={t.searchPlaceholder}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-white/10 text-xs text-slate-800 dark:text-slate-100 rounded-lg pl-8 pr-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-rose-500"
                  />
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
                </div>
              </div>
            </div>

            {/* Reading Cards */}
            {filteredReadings.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-500 dark:text-slate-400">
                {t.nothingFound}
              </div>
            ) : (
              <div className="space-y-3">
                {filteredReadings.map((reading) => {
                  const status = classifyBloodPressure(reading.systolic, reading.diastolic, language);
                  const dt = formatRussianDateTime(reading.timestamp, language);
                  const pulsePressure = reading.systolic - reading.diastolic;

                  const isRed = status.color === 'red';
                  const isYellow = status.color === 'yellow';
                  const isBlue = status.color === 'blue';

                  return (
                    <div
                      key={reading.id}
                      className={`p-4 rounded-xl border transition-all backdrop-blur-xs hover:shadow-xs ${
                        isRed
                          ? 'bg-rose-50/70 dark:bg-red-950/30 border-red-300 dark:border-red-900/70 shadow-2xs'
                          : isYellow
                          ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-300 dark:border-amber-900/70 shadow-2xs'
                          : isBlue
                          ? 'bg-sky-50/70 dark:bg-sky-950/30 border-sky-300 dark:border-sky-900/70 shadow-2xs'
                          : 'bg-white/80 dark:bg-slate-800/80 border-slate-200/90 dark:border-slate-700 shadow-2xs hover:bg-white dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div className="flex items-start sm:items-center space-x-4">
                          <div
                            className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                              isRed
                                ? 'bg-red-600 text-white shadow-2xs'
                                : isYellow
                                ? 'bg-amber-500 text-white shadow-2xs'
                                : isBlue
                                ? 'bg-sky-500 text-white shadow-2xs'
                                : 'bg-emerald-600 text-white shadow-2xs'
                            }`}
                            title={status.title}
                          >
                            {isRed ? (
                              <AlertOctagon className="w-6 h-6" />
                            ) : isYellow ? (
                              <AlertTriangle className="w-6 h-6" />
                            ) : (
                              <CheckCircle2 className="w-6 h-6" />
                            )}
                          </div>

                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xl font-black text-slate-900 dark:text-white">
                                {reading.systolic} / {reading.diastolic}
                              </span>
                              <span className="text-xs text-slate-500 font-semibold">{t.mmhg}</span>

                              <span
                                className={`text-[11px] font-extrabold px-2 py-0.5 rounded-md ${
                                  isRed
                                    ? 'bg-red-600 text-white'
                                    : isYellow
                                    ? 'bg-amber-500 text-white'
                                    : isBlue
                                    ? 'bg-sky-600 text-white'
                                    : 'bg-emerald-600 text-white'
                                }`}
                              >
                                {status.badge}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1">
                              <span className="flex items-center text-slate-700 dark:text-slate-300 font-medium">
                                <Calendar className="w-3.5 h-3.5 mr-1 text-slate-400" />
                                {dt.fullStr}
                              </span>
                              <span>•</span>
                              <span className="flex items-center">
                                <Clock className="w-3.5 h-3.5 mr-1 text-slate-400" />
                                {getTimeOfDayLabel(reading.timeOfDay, language)}
                              </span>
                              <span>•</span>
                              <span>{t.handLabel}: {reading.hand === 'left' ? t.handLeft : t.handRight}</span>
                            </div>
                          </div>
                        </div>

                        {/* Right: Pulse, Meds, Actions */}
                        <div className="flex items-center justify-between md:justify-end space-x-3 pt-2 md:pt-0 border-t md:border-t-0 border-slate-200 dark:border-slate-700">
                          <div className="text-right">
                            <div className="flex items-center space-x-1 text-xs font-bold text-slate-800 dark:text-slate-200">
                              <Heart className="w-3.5 h-3.5 text-rose-600 fill-rose-600" />
                              <span>{reading.pulse} {t.bpm}</span>
                            </div>
                            <span className="text-[10px] text-slate-400 block">
                              {language === 'en' ? 'PP' : 'ПТ'}: {pulsePressure} {t.mmhg}
                            </span>
                          </div>

                          {reading.takenMedication && (
                            <span
                              className="bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300 border border-amber-200 dark:border-amber-900 text-[11px] font-bold px-2 py-1 rounded-lg flex items-center"
                              title={t.medsYes}
                            >
                              <Pill className="w-3.5 h-3.5 mr-1 text-amber-700 dark:text-amber-400" />
                              {t.medsYes}
                            </span>
                          )}

                          <div className="flex items-center space-x-1 pl-2">
                            <button
                              type="button"
                              onClick={() => onEditReading(reading)}
                              className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                              title={t.editBtn}
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(t.deleteConfirm || 'Delete reading?')) {
                                  onDeleteReading(reading.id);
                                }
                              }}
                              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950 transition-colors cursor-pointer"
                              title={t.deleteBtn}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Symptoms & Notes */}
                      {(reading.symptoms.length > 0 ||
                        reading.notes ||
                        (reading.medicationsTaken && reading.medicationsTaken.length > 0)) && (
                        <div className="mt-2.5 pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex flex-wrap items-center gap-1.5 text-[11px]">
                          {reading.medicationsTaken && reading.medicationsTaken.length > 0 && (
                            <span className="bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800 font-semibold">
                              💊 {reading.medicationsTaken.join(', ')}
                            </span>
                          )}
                          {reading.symptoms.map((s) => (
                            <span
                              key={s}
                              className="bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded"
                            >
                              {s}
                            </span>
                          ))}
                          {reading.notes && (
                            <span className="text-slate-600 dark:text-slate-400 italic">
                              «{reading.notes}»
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
