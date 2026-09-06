import React, { useState } from 'react';
import {
  Heart,
  Plus,
  Minus,
  Check,
  Pill,
  User,
  Users,
  Activity,
  Sparkles,
  ChevronDown,
  Clock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
} from 'lucide-react';
import { AppLanguage, BpReading, Medication, UserProfile } from '../types';
import { classifyBloodPressure, getTimeOfDay } from '../utils/bloodPressureUtils';
import { getTranslation } from '../utils/translations';

interface QuickAddReadingBarProps {
  activeProfile: UserProfile;
  allProfiles: UserProfile[];
  onSelectProfile: (id: string) => void;
  onSaveReading: (reading: Omit<BpReading, 'id'>) => void;
  onOpenDetailedModal: () => void;
  onOpenProfileModal: () => void;
  onOpenAdvice?: () => void;
  medications: Medication[];
  language?: AppLanguage;
}

export const QuickAddReadingBar: React.FC<QuickAddReadingBarProps> = ({
  activeProfile,
  allProfiles,
  onSelectProfile,
  onSaveReading,
  onOpenDetailedModal,
  onOpenProfileModal,
  onOpenAdvice,
  medications,
  language = 'uk',
}) => {
  const t = getTranslation(language);
  const [systolic, setSystolic] = useState<number>(120);
  const [diastolic, setDiastolic] = useState<number>(80);
  const [pulse, setPulse] = useState<number>(72);
  const [hand, setHand] = useState<'left' | 'right'>('left');
  const [takenMedication, setTakenMedication] = useState<boolean>(false);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  const currentClassification = classifyBloodPressure(systolic, diastolic, language);

  const handleQuickPreset = (sys: number, dia: number) => {
    setSystolic(sys);
    setDiastolic(dia);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date();

    onSaveReading({
      profileId: activeProfile.id,
      timestamp: now.toISOString(),
      systolic: Number(systolic),
      diastolic: Number(diastolic),
      pulse: Number(pulse),
      hand,
      takenMedication,
      medicationsTaken: takenMedication ? medications.map((m) => m.name) : [],
      symptoms: [],
      notes: '',
      timeOfDay: getTimeOfDay(now),
    });

    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
    }, 2500);
  };

  return (
    <div
      className="bg-white/70 dark:bg-slate-900/50 backdrop-blur-md rounded-2xl border border-slate-200/70 dark:border-white/10 shadow-xs p-4 sm:p-5 mb-6 transition-all"
      id="quick-bp-entry-bar"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3.5 border-b border-slate-200/60 dark:border-white/10">
        {/* Хто вимірює тиск — ім'я профілю */}
        <div className="flex items-center flex-wrap gap-2">
          <div className="flex items-center bg-white/60 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 text-slate-800 dark:text-slate-200 px-3 py-1.5 rounded-xl text-xs font-bold shadow-2xs backdrop-blur-xs">
            <User className="w-4 h-4 text-rose-500 mr-1.5" />
            <span>{t.activePerson}:</span>
            <select
              value={activeProfile.id}
              onChange={(e) => onSelectProfile(e.target.value)}
              className="bg-transparent font-extrabold text-slate-900 dark:text-white ml-1 cursor-pointer focus:outline-none underline decoration-rose-400"
              title={t.selectPerson}
            >
              {allProfiles.map((p) => (
                <option key={p.id} value={p.id} className="text-slate-900 dark:bg-slate-900 dark:text-white font-normal">
                  {p.name} ({p.age} {t.yearsOld})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={onOpenProfileModal}
            className="text-[11px] text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 underline transition-colors cursor-pointer"
          >
            {t.tabProfiles}
          </button>
        </div>

        {/* Індикатор норми та кнопка поради */}
        <div className="flex items-center flex-wrap gap-2">
          {onOpenAdvice && (
            <button
              type="button"
              onClick={onOpenAdvice}
              className="inline-flex items-center bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-800 dark:text-rose-200 text-xs font-bold px-3 py-1.5 rounded-xl transition-colors shadow-2xs backdrop-blur-xs cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 mr-1.5 text-rose-500" />
              {t.navAdvice}
            </button>
          )}

          <div
            className={`flex items-center space-x-2 px-3 py-1.5 rounded-xl border text-xs font-bold backdrop-blur-xs ${
              currentClassification.color === 'red'
                ? 'bg-rose-500/15 border-rose-500/30 text-rose-800 dark:text-rose-200'
                : currentClassification.color === 'yellow'
                ? 'bg-amber-500/15 border-amber-500/30 text-amber-800 dark:text-amber-200'
                : currentClassification.color === 'blue'
                ? 'bg-sky-500/15 border-sky-500/30 text-sky-800 dark:text-sky-200'
                : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-800 dark:text-emerald-200'
            }`}
          >
            {currentClassification.color === 'red' ? (
              <AlertOctagon className="w-4 h-4 text-rose-500" />
            ) : currentClassification.color === 'yellow' ? (
              <AlertTriangle className="w-4 h-4 text-amber-500" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            )}
            <span>{currentClassification.title}</span>
            <span
              className={`text-[10px] px-1.5 py-0.5 rounded font-extrabold ${
                currentClassification.color === 'red'
                  ? 'bg-rose-500/80 text-white'
                  : currentClassification.color === 'yellow'
                  ? 'bg-amber-500/80 text-white'
                  : currentClassification.color === 'blue'
                  ? 'bg-sky-500/80 text-white'
                  : 'bg-emerald-500/80 text-white'
              }`}
            >
              {currentClassification.badge}
            </span>
          </div>
        </div>
      </div>

      {/* Форма швидкого запису */}
      <form onSubmit={handleSave} className="mt-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* SYS Верхній */}
          <div className="bg-white/40 dark:bg-white/5 p-3 rounded-xl border border-slate-200/60 dark:border-white/10 backdrop-blur-xs">
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                {t.systolicLabel} ({t.systolicShort}):
              </label>
              <span className="text-[10px] text-slate-400">{t.mmhg}</span>
            </div>
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => setSystolic((prev) => Math.max(60, prev - 5))}
                className="w-8 h-8 rounded-lg bg-white/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-white/10 hover:bg-white dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 font-bold text-xs shadow-2xs backdrop-blur-xs cursor-pointer"
                title="-5"
              >
                -5
              </button>
              <button
                type="button"
                onClick={() => setSystolic((prev) => Math.max(60, prev - 1))}
                className="w-8 h-8 rounded-lg bg-white/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-white/10 hover:bg-white dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 font-bold shadow-2xs backdrop-blur-xs cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <input
                type="number"
                value={systolic}
                onChange={(e) => setSystolic(Number(e.target.value))}
                min={60}
                max={260}
                className="w-full text-center text-xl font-black bg-white/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-white/10 rounded-lg py-1 text-slate-900 dark:text-white backdrop-blur-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                required
              />
              <button
                type="button"
                onClick={() => setSystolic((prev) => Math.min(260, prev + 1))}
                className="w-8 h-8 rounded-lg bg-white/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-white/10 hover:bg-white dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 font-bold shadow-2xs backdrop-blur-xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setSystolic((prev) => Math.min(260, prev + 5))}
                className="w-8 h-8 rounded-lg bg-white/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-white/10 hover:bg-white dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 font-bold text-xs shadow-2xs backdrop-blur-xs cursor-pointer"
                title="+5"
              >
                +5
              </button>
            </div>
          </div>

          {/* DIA Нижній */}
          <div className="bg-white/40 dark:bg-white/5 p-3 rounded-xl border border-slate-200/60 dark:border-white/10 backdrop-blur-xs">
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                {t.diastolicLabel} ({t.diastolicShort}):
              </label>
              <span className="text-[10px] text-slate-400">{t.mmhg}</span>
            </div>
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => setDiastolic((prev) => Math.max(40, prev - 5))}
                className="w-8 h-8 rounded-lg bg-white/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-white/10 hover:bg-white dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 font-bold text-xs shadow-2xs backdrop-blur-xs cursor-pointer"
                title="-5"
              >
                -5
              </button>
              <button
                type="button"
                onClick={() => setDiastolic((prev) => Math.max(40, prev - 1))}
                className="w-8 h-8 rounded-lg bg-white/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-white/10 hover:bg-white dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 font-bold shadow-2xs backdrop-blur-xs cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <input
                type="number"
                value={diastolic}
                onChange={(e) => setDiastolic(Number(e.target.value))}
                min={40}
                max={160}
                className="w-full text-center text-xl font-black bg-white/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-white/10 rounded-lg py-1 text-slate-900 dark:text-white backdrop-blur-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                required
              />
              <button
                type="button"
                onClick={() => setDiastolic((prev) => Math.min(160, prev + 1))}
                className="w-8 h-8 rounded-lg bg-white/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-white/10 hover:bg-white dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 font-bold shadow-2xs backdrop-blur-xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDiastolic((prev) => Math.min(160, prev + 5))}
                className="w-8 h-8 rounded-lg bg-white/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-white/10 hover:bg-white dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 font-bold text-xs shadow-2xs backdrop-blur-xs cursor-pointer"
                title="+5"
              >
                +5
              </button>
            </div>
          </div>

          {/* Пульс */}
          <div className="bg-white/40 dark:bg-white/5 p-3 rounded-xl border border-slate-200/60 dark:border-white/10 backdrop-blur-xs flex flex-col justify-between">
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center">
                <Activity className="w-3.5 h-3.5 text-rose-500 mr-1" />
                {t.pulseLabel}:
              </label>
              <span className="text-[10px] text-slate-400">{t.bpm}</span>
            </div>
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => setPulse((prev) => Math.max(35, prev - 1))}
                className="w-8 h-8 rounded-lg bg-white/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-white/10 hover:bg-white dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 font-bold shadow-2xs backdrop-blur-xs cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <input
                type="number"
                value={pulse}
                onChange={(e) => setPulse(Number(e.target.value))}
                min={35}
                max={220}
                className="w-full text-center text-xl font-black bg-white/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-white/10 rounded-lg py-1 text-slate-900 dark:text-white backdrop-blur-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                required
              />
              <button
                type="button"
                onClick={() => setPulse((prev) => Math.min(220, prev + 1))}
                className="w-8 h-8 rounded-lg bg-white/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-white/10 hover:bg-white dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 font-bold shadow-2xs backdrop-blur-xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Нижній рядок: пресети, таблетки та кнопка збереження */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
          {/* Пресети і чекбокс ліків */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">{t.quickPresets}:</span>
            {[
              { sys: 120, dia: 80, label: '120/80' },
              { sys: 130, dia: 85, label: '130/85' },
              { sys: 140, dia: 90, label: '140/90' },
              { sys: 150, dia: 95, label: '150/95' },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => handleQuickPreset(p.sys, p.dia)}
                className="text-[11px] font-bold bg-white/60 dark:bg-white/5 hover:bg-white dark:hover:bg-white/15 border border-slate-200/60 dark:border-white/10 text-slate-700 dark:text-slate-300 px-2.5 py-1 rounded-lg transition-all backdrop-blur-xs cursor-pointer shadow-2xs"
              >
                {p.label}
              </button>
            ))}

            {/* Чекбокс таблетки */}
            <label className="flex items-center space-x-1.5 ml-1 text-xs text-amber-900 dark:text-amber-200 bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 rounded-lg cursor-pointer hover:bg-amber-500/20 transition-colors backdrop-blur-xs">
              <input
                type="checkbox"
                checked={takenMedication}
                onChange={(e) => setTakenMedication(e.target.checked)}
                className="rounded text-amber-600 focus:ring-amber-500 h-3.5 w-3.5"
              />
              <Pill className="w-3.5 h-3.5 text-amber-600" />
              <span className="font-semibold text-[11px]">{t.medsTakenLabel}</span>
            </label>
          </div>

          {/* Кнопки запису */}
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={onOpenDetailedModal}
              className="px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-white/60 dark:hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
            >
              {t.navRecord} →
            </button>

            <button
              type="submit"
              id="btn-quick-save-reading"
              className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 shadow-sm transition-all cursor-pointer ${
                savedSuccess
                  ? 'bg-emerald-600 text-white animate-bounce'
                  : 'bg-rose-600 hover:bg-rose-700 text-white'
              }`}
            >
              {savedSuccess ? (
                <>
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>{t.readingSavedSuccess} ({activeProfile.name})!</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>{t.saveReadingBtn}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
