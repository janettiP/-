import React, { useState } from 'react';
import {
  Heart,
  Plus,
  Minus,
  Check,
  Pill,
  User,
  Activity,
  Sparkles,
  Clock,
  Calendar,
  AlertTriangle,
  AlertOctagon,
  CheckCircle2,
  HelpCircle,
  ShieldCheck,
  ChevronRight,
  Sun,
  Moon,
  Sunrise,
  Sunset,
} from 'lucide-react';
import { AppLanguage, BpReading, Medication, TimeOfDay, UserProfile } from '../types';
import {
  classifyBloodPressure,
  classifyPulse,
  COMMON_SYMPTOMS,
  getTimeOfDay,
  getTimeOfDayLabel,
} from '../utils/bloodPressureUtils';
import { getTranslation } from '../utils/translations';

interface RecordReadingViewProps {
  activeProfile: UserProfile;
  allProfiles: UserProfile[];
  onSelectProfile: (id: string) => void;
  onSaveReading: (reading: Omit<BpReading, 'id'>) => void;
  onOpenProfileModal: () => void;
  onOpenMedicationsModal: () => void;
  onOpenGuideModal: () => void;
  medications: Medication[];
  onNavigateToJournal: () => void;
  language?: AppLanguage;
}

export const RecordReadingView: React.FC<RecordReadingViewProps> = ({
  activeProfile,
  allProfiles,
  onSelectProfile,
  onSaveReading,
  onOpenProfileModal,
  onOpenMedicationsModal,
  onOpenGuideModal,
  medications,
  onNavigateToJournal,
  language = 'uk',
}) => {
  const t = getTranslation(language);
  const [systolic, setSystolic] = useState<number>(120);
  const [diastolic, setDiastolic] = useState<number>(80);
  const [pulse, setPulse] = useState<number>(72);
  const [hand, setHand] = useState<'left' | 'right'>('left');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(() => getTimeOfDay(new Date()));
  const [takenMedication, setTakenMedication] = useState<boolean>(false);
  const [selectedMeds, setSelectedMeds] = useState<string[]>([]);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [notes, setNotes] = useState<string>('');
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  // Класифікація поточних введених цифр
  const classification = classifyBloodPressure(systolic, diastolic, language);
  const pulseInfo = classifyPulse(pulse, language);
  const pulsePressure = systolic - diastolic;

  const handlePreset = (sys: number, dia: number) => {
    setSystolic(sys);
    setDiastolic(dia);
  };

  const handleToggleMed = (medName: string) => {
    setSelectedMeds((prev) => {
      const next = prev.includes(medName) ? prev.filter((m) => m !== medName) : [...prev, medName];
      if (next.length > 0) {
        setTakenMedication(true);
      }
      return next;
    });
  };

  const handleToggleSymptom = (sym: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(sym) ? prev.filter((s) => s !== sym) : [...prev, sym]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date();

    const medsList = takenMedication
      ? selectedMeds.length > 0
        ? selectedMeds
        : medications.map((m) => m.name)
      : [];

    onSaveReading({
      profileId: activeProfile.id,
      timestamp: now.toISOString(),
      systolic: Number(systolic),
      diastolic: Number(diastolic),
      pulse: Number(pulse),
      hand,
      takenMedication: takenMedication || selectedMeds.length > 0,
      medicationsTaken: medsList,
      symptoms: selectedSymptoms,
      notes: notes.trim(),
      timeOfDay,
    });

    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
    }, 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6" id="record-reading-view">
      {/* Заголовок сторінки */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-2xl bg-rose-600 text-white flex items-center justify-center shadow-xs">
            <Heart className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
              {t.navRecord}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.appSubtitle}
            </p>
          </div>
        </div>

        {/* Перемикач профілю */}
        <div className="flex items-center space-x-2 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 px-3.5 py-2 rounded-xl text-xs">
          <User className="w-4 h-4 text-rose-600 shrink-0" />
          <span className="text-slate-600 dark:text-slate-300 font-medium">{t.activePerson}:</span>
          <select
            value={activeProfile.id}
            onChange={(e) => onSelectProfile(e.target.value)}
            className="bg-transparent font-bold text-rose-950 dark:text-rose-200 cursor-pointer focus:outline-none underline decoration-rose-300 text-xs"
          >
            {allProfiles.map((p) => (
              <option key={p.id} value={p.id} className="text-slate-900 dark:bg-slate-900 dark:text-white font-normal">
                {p.name} ({p.age} {t.yearsOld}, {p.gender === 'male' ? t.maleShort : t.femaleShort})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onOpenProfileModal}
            className="text-[11px] text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white underline ml-1"
          >
            {t.navSettings}
          </button>
        </div>
      </div>

      {/* Сповіщення про успішне збереження */}
      {savedSuccess && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/50 border-2 border-emerald-400 dark:border-emerald-700 text-emerald-950 dark:text-emerald-200 rounded-2xl flex items-center justify-between animate-fadeIn shadow-xs">
          <div className="flex items-center space-x-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div>
              <h4 className="font-bold text-sm">
                {t.readingSavedSuccess} ({systolic}/{diastolic}) — {activeProfile.name}!
              </h4>
              <p className="text-xs text-emerald-700 dark:text-emerald-300">
                {t.chartAndJournalDesc}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onNavigateToJournal}
            className="text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl transition-colors shrink-0"
          >
            {t.chartAndJournal} →
          </button>
        </div>
      )}

      {/* Форма введення */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Індикатор статусу за введеними цифрами */}
        <div
          className={`p-4 sm:p-5 rounded-2xl border transition-all ${
            classification.color === 'red'
              ? 'bg-red-50/90 dark:bg-red-950/40 border-red-300 dark:border-red-800 text-red-950 dark:text-red-200'
              : classification.color === 'yellow'
              ? 'bg-amber-50/90 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-950 dark:text-amber-200'
              : classification.color === 'blue'
              ? 'bg-sky-50/90 dark:bg-sky-950/40 border-sky-300 dark:border-sky-800 text-sky-950 dark:text-sky-200'
              : 'bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-950 dark:text-emerald-200'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  classification.color === 'red'
                    ? 'bg-red-600 text-white'
                    : classification.color === 'yellow'
                    ? 'bg-amber-500 text-white'
                    : classification.color === 'blue'
                    ? 'bg-sky-600 text-white'
                    : 'bg-emerald-600 text-white'
                }`}
              >
                {classification.color === 'red' ? (
                  <AlertOctagon className="w-5 h-5" />
                ) : classification.color === 'yellow' ? (
                  <AlertTriangle className="w-5 h-5" />
                ) : (
                  <CheckCircle2 className="w-5 h-5" />
                )}
              </div>

              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-black text-base">{classification.title}</span>
                  <span
                    className={`text-xs font-extrabold px-2 py-0.5 rounded-md ${
                      classification.color === 'red'
                        ? 'bg-red-600 text-white'
                        : classification.color === 'yellow'
                        ? 'bg-amber-500 text-white'
                        : classification.color === 'blue'
                        ? 'bg-sky-600 text-white'
                        : 'bg-emerald-600 text-white'
                    }`}
                  >
                    {classification.badge}
                  </span>
                </div>
                <p className="text-xs opacity-90 mt-0.5">{classification.subtitle} • {classification.advice}</p>
              </div>
            </div>

            <div className="text-xs sm:text-right shrink-0 bg-white/70 dark:bg-black/40 px-3 py-1.5 rounded-xl border border-black/5 dark:border-white/10">
              <span className="text-slate-500 dark:text-slate-400 block text-[10px]">{t.personNorm} ({activeProfile.age} {t.yearsOld}):</span>
              <span className="font-bold text-slate-800 dark:text-slate-200">
                {activeProfile.targetSysMin}–{activeProfile.targetSysMax} / {activeProfile.targetDiaMin}–{activeProfile.targetDiaMax} {t.mmhg}
              </span>
            </div>
          </div>
        </div>

        {/* 1. Блок цифр (SYS, DIA, Пульс) */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center">
              <Activity className="w-4 h-4 text-rose-600 mr-2" />
              1. {t.systolicLabel} / {t.diastolicLabel} / {t.pulseLabel}
            </h3>
            {/* Пресети */}
            <div className="flex items-center space-x-1.5">
              <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">{t.quickPresets}:</span>
              {[
                { s: 120, d: 80, label: '120/80' },
                { s: 130, d: 85, label: '130/85' },
                { s: 140, d: 90, label: '140/90' },
                { s: 150, d: 95, label: '150/95' },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => handlePreset(p.s, p.d)}
                  className="text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-2.5 py-1 rounded-lg transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* SYS */}
            <div className="bg-rose-50/50 dark:bg-rose-950/20 p-4 rounded-2xl border border-rose-100 dark:border-rose-900/40 flex flex-col justify-between">
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-bold text-rose-950 dark:text-rose-300 uppercase tracking-wide">
                  {t.systolicLabel} ({t.systolicShort})
                </label>
                <span className="text-[11px] text-rose-600 font-semibold">{t.mmhg}</span>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setSystolic((p) => Math.max(60, p - 5))}
                  className="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-slate-700 flex items-center justify-center text-rose-900 dark:text-rose-200 font-bold text-xs"
                >
                  -5
                </button>
                <button
                  type="button"
                  onClick={() => setSystolic((p) => Math.max(60, p - 1))}
                  className="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-slate-700 flex items-center justify-center text-rose-900 dark:text-rose-200 font-bold"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  type="number"
                  value={systolic}
                  onChange={(e) => setSystolic(Number(e.target.value))}
                  min={60}
                  max={260}
                  className="w-full text-center text-3xl font-black bg-white dark:bg-slate-800 border-2 border-rose-300 dark:border-rose-700 rounded-xl py-1.5 text-rose-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                  required
                />
                <button
                  type="button"
                  onClick={() => setSystolic((p) => Math.min(260, p + 1))}
                  className="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-slate-700 flex items-center justify-center text-rose-900 dark:text-rose-200 font-bold"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSystolic((p) => Math.min(260, p + 5))}
                  className="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-slate-700 flex items-center justify-center text-rose-900 dark:text-rose-200 font-bold text-xs"
                >
                  +5
                </button>
              </div>
              <p className="text-[11px] text-rose-700/80 dark:text-rose-400 mt-2 text-center">{t.systolicLabel}</p>
            </div>

            {/* DIA */}
            <div className="bg-blue-50/50 dark:bg-blue-950/20 p-4 rounded-2xl border border-blue-100 dark:border-blue-900/40 flex flex-col justify-between">
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-bold text-blue-950 dark:text-blue-300 uppercase tracking-wide">
                  {t.diastolicLabel} ({t.diastolicShort})
                </label>
                <span className="text-[11px] text-blue-600 font-semibold">{t.mmhg}</span>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setDiastolic((p) => Math.max(40, p - 5))}
                  className="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-slate-700 flex items-center justify-center text-blue-900 dark:text-blue-200 font-bold text-xs"
                >
                  -5
                </button>
                <button
                  type="button"
                  onClick={() => setDiastolic((p) => Math.max(40, p - 1))}
                  className="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-slate-700 flex items-center justify-center text-blue-900 dark:text-blue-200 font-bold"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  type="number"
                  value={diastolic}
                  onChange={(e) => setDiastolic(Number(e.target.value))}
                  min={40}
                  max={160}
                  className="w-full text-center text-3xl font-black bg-white dark:bg-slate-800 border-2 border-blue-300 dark:border-blue-700 rounded-xl py-1.5 text-blue-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                <button
                  type="button"
                  onClick={() => setDiastolic((p) => Math.min(160, p + 1))}
                  className="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-slate-700 flex items-center justify-center text-blue-900 dark:text-blue-200 font-bold"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDiastolic((p) => Math.min(160, p + 5))}
                  className="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-slate-700 flex items-center justify-center text-blue-900 dark:text-blue-200 font-bold text-xs"
                >
                  +5
                </button>
              </div>
              <p className="text-[11px] text-blue-700/80 dark:text-blue-400 mt-2 text-center">{t.diastolicLabel}</p>
            </div>

            {/* Pulse */}
            <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide flex items-center">
                  <Heart className="w-3.5 h-3.5 text-rose-500 mr-1 fill-rose-500" />
                  {t.pulseLabel} ({t.pulseShort})
                </label>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">{t.bpm}</span>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setPulse((p) => Math.max(35, p - 5))}
                  className="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center text-slate-800 dark:text-slate-200 font-bold text-xs"
                >
                  -5
                </button>
                <button
                  type="button"
                  onClick={() => setPulse((p) => Math.max(35, p - 1))}
                  className="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center text-slate-800 dark:text-slate-200 font-bold"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  type="number"
                  value={pulse}
                  onChange={(e) => setPulse(Number(e.target.value))}
                  min={35}
                  max={220}
                  className="w-full text-center text-3xl font-black bg-white dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-600 rounded-xl py-1.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                  required
                />
                <button
                  type="button"
                  onClick={() => setPulse((p) => Math.min(220, p + 1))}
                  className="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center text-slate-800 dark:text-slate-200 font-bold"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPulse((p) => Math.min(220, p + 5))}
                  className="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center text-slate-800 dark:text-slate-200 font-bold text-xs"
                >
                  +5
                </button>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 text-center">
                {pulseInfo.text} • ПТ: {pulsePressure} {t.mmhg}
              </p>
            </div>
          </div>
        </div>

        {/* 2. Час доби та рука вимірювання */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center pb-2 border-b border-slate-100 dark:border-slate-800">
            <Clock className="w-4 h-4 text-indigo-600 mr-2" />
            2. {t.timeOfDayLabel} & {t.handLabel}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Час доби */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                {t.timeOfDayLabel}:
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { id: 'morning', label: t.timeMorning, icon: Sunrise, color: 'text-amber-600' },
                  { id: 'day', label: t.timeDay, icon: Sun, color: 'text-yellow-600' },
                  { id: 'evening', label: t.timeEvening, icon: Sunset, color: 'text-orange-600' },
                  { id: 'night', label: t.timeNight, icon: Moon, color: 'text-indigo-600' },
                ].map((item) => {
                  const Icon = item.icon;
                  const isSelected = timeOfDay === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTimeOfDay(item.id as TimeOfDay)}
                      className={`py-2 px-1 rounded-xl text-xs font-bold flex flex-col items-center justify-center transition-all border ${
                        isSelected
                          ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                          : 'bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <Icon className={`w-4 h-4 mb-1 ${isSelected ? 'text-white' : item.color}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Рука */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                {t.handLabel}:
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'left', label: t.handLeft },
                  { id: 'right', label: t.handRight },
                ].map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => setHand(h.id as any)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all border ${
                      hand === h.id
                        ? 'bg-slate-900 dark:bg-slate-700 text-white border-slate-900 dark:border-slate-600 shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {h.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 3. Прийом ліків */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center">
              <Pill className="w-4 h-4 text-amber-600 mr-2" />
              3. {t.medsTakenLabel}
            </h3>
            <button
              type="button"
              onClick={onOpenMedicationsModal}
              className="text-xs text-amber-800 dark:text-amber-300 hover:text-amber-950 font-bold underline"
            >
              + {t.tabMedications}
            </button>
          </div>

          <label className="flex items-center space-x-3 p-3 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 cursor-pointer hover:bg-amber-100/70 transition-colors">
            <input
              type="checkbox"
              checked={takenMedication || selectedMeds.length > 0}
              onChange={(e) => {
                setTakenMedication(e.target.checked);
                if (!e.target.checked) setSelectedMeds([]);
              }}
              className="w-5 h-5 rounded text-amber-600 focus:ring-amber-500"
            />
            <div>
              <span className="font-bold text-xs text-amber-950 dark:text-amber-200 block">
                {t.medsYes}
              </span>
            </div>
          </label>

          {medications.length > 0 && (
            <div className="pt-2">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-2">
                {t.tabMedications}:
              </span>
              <div className="flex flex-wrap gap-2">
                {medications.map((m) => {
                  const isSelected = selectedMeds.includes(m.name);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleToggleMed(m.name)}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-xl border transition-all flex items-center space-x-1.5 ${
                        isSelected
                          ? 'bg-amber-600 text-white border-amber-600 shadow-2xs'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Pill className="w-3 h-3" />
                      <span>{m.name}</span>
                      {m.dosage && <span className="opacity-80 text-[10px]">({m.dosage})</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* 4. Симптоми та самопочуття */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span>4. {t.symptomsLabel}</span>
          </h3>

          <div className="flex flex-wrap gap-1.5">
            {COMMON_SYMPTOMS.map((sym) => {
              const isSelected = selectedSymptoms.includes(sym);
              return (
                <button
                  key={sym}
                  type="button"
                  onClick={() => handleToggleSymptom(sym)}
                  className={`text-xs font-medium px-3 py-1.5 rounded-xl border transition-all ${
                    isSelected
                      ? 'bg-rose-600 text-white border-rose-600 font-bold shadow-2xs'
                      : 'bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {sym}
                </button>
              );
            })}
          </div>

          <div className="pt-2">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              {t.notesLabel}:
            </label>
            <input
              type="text"
              placeholder={t.notesPlaceholder}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>
        </div>

        {/* Кнопка відправки форми */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={onOpenGuideModal}
            className="flex items-center justify-center space-x-1 text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <HelpCircle className="w-4 h-4 text-slate-500" />
            <span>{t.tabGuide}</span>
          </button>

          <button
            type="submit"
            id="btn-save-record-full-page"
            className="bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white text-sm font-black py-3.5 px-8 rounded-2xl shadow-sm hover:shadow-md transition-all flex items-center justify-center space-x-2"
          >
            <Check className="w-5 h-5 stroke-[3]" />
            <span>{t.saveReadingBtn} ({systolic}/{diastolic})</span>
          </button>
        </div>
      </form>
    </div>
  );
};
