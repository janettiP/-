import React, { useState, useMemo } from 'react';
import {
  X,
  Sparkles,
  Pill,
  Heart,
  Activity,
  AlertTriangle,
  AlertOctagon,
  CheckCircle2,
  ArrowDownCircle,
  ArrowUpRight,
  TrendingUp,
  TrendingDown,
  Info,
  Clock,
  Plus,
  PhoneCall,
  Wind,
  Droplets,
  ShieldAlert,
  ChevronRight,
  Stethoscope,
  Sliders,
  Check,
} from 'lucide-react';
import { BpReading, Medication, StatusColor, UserProfile } from '../types';
import {
  classifyBloodPressure,
  classifyPulse,
  getNormsForAge,
  formatRussianDateTime,
} from '../utils/bloodPressureUtils';

interface PressureAdviceModalProps {
  isOpen: boolean;
  onClose: () => void;
  latestReading: BpReading | null;
  profile: UserProfile;
  medications: Medication[];
  allReadings: BpReading[];
  onOpenMedicationsModal: () => void;
  onSaveReading?: (reading: Omit<BpReading, 'id'>) => void;
}

export const PressureAdviceModal: React.FC<PressureAdviceModalProps> = ({
  isOpen,
  onClose,
  latestReading,
  profile,
  medications,
  allReadings,
  onOpenMedicationsModal,
  onSaveReading,
}) => {
  // Можливість тестувати / порівнювати довільні значення тиску
  const [useCustomValues, setUseCustomValues] = useState<boolean>(false);
  const [customSys, setCustomSys] = useState<number>(latestReading ? latestReading.systolic : 135);
  const [customDia, setCustomDia] = useState<number>(latestReading ? latestReading.diastolic : 85);
  const [customPulse, setCustomPulse] = useState<number>(latestReading ? latestReading.pulse : 72);

  // Активна вкладка в модальному вікні
  const [activeTab, setActiveTab] = useState<'comparison' | 'meds' | 'firstaid' | 'guide'>('comparison');

  // Позначка про прийом ліків прямо з модалки
  const [justTakenMed, setJustTakenMed] = useState<string | null>(null);

  // Визначення значень, що аналізуються
  const currentSys = useCustomValues || !latestReading ? customSys : latestReading.systolic;
  const currentDia = useCustomValues || !latestReading ? customDia : latestReading.diastolic;
  const currentPulse = useCustomValues || !latestReading ? customPulse : latestReading.pulse;

  const ageNorm = useMemo(() => {
    return getNormsForAge(profile.age, profile.gender);
  }, [profile.age, profile.gender]);

  const targetSysMin = profile.targetSysMin || ageNorm.sysMin;
  const targetSysMax = profile.targetSysMax || ageNorm.sysMax;
  const targetDiaMin = profile.targetDiaMin || ageNorm.diaMin;
  const targetDiaMax = profile.targetDiaMax || ageNorm.diaMax;

  // Класифікація поточних аналізованих показників
  const classification = useMemo(() => {
    return classifyBloodPressure(currentSys, currentDia);
  }, [currentSys, currentDia]);

  const pulseInfo = useMemo(() => {
    return classifyPulse(currentPulse);
  }, [currentPulse]);

  const pulsePressure = currentSys - currentDia;

  // Порівняння з середньою статистикою за 7 днів
  const weeklyAvg = useMemo(() => {
    const recent = allReadings.filter((r) => {
      const diffDays = (Date.now() - new Date(r.timestamp).getTime()) / (1000 * 3600 * 24);
      return diffDays <= 7;
    });
    if (recent.length === 0) return null;
    const sumSys = recent.reduce((acc, r) => acc + r.systolic, 0);
    const sumDia = recent.reduce((acc, r) => acc + r.diastolic, 0);
    const sumPulse = recent.reduce((acc, r) => acc + r.pulse, 0);
    return {
      sys: Math.round(sumSys / recent.length),
      dia: Math.round(sumDia / recent.length),
      pulse: Math.round(sumPulse / recent.length),
      count: recent.length,
    };
  }, [allReadings]);

  // Різниця з нормою
  const sysDiffMax = currentSys - targetSysMax;
  const sysDiffMin = targetSysMin - currentSys;
  const diaDiffMax = currentDia - targetDiaMax;
  const diaDiffMin = targetDiaMin - currentDia;

  // Ліки профілю
  const profileMeds = useMemo(() => {
    return medications.filter((m) => m.profileId === profile.id);
  }, [medications, profile.id]);

  if (!isOpen) return null;

  const handleMarkMedTaken = (med: Medication) => {
    setJustTakenMed(med.name);
    if (latestReading && onSaveReading) {
      // Оновлюємо останній замір з відміткою ліків
      onSaveReading({
        ...latestReading,
        takenMedication: true,
        medicationsTaken: Array.from(new Set([...(latestReading.medicationsTaken || []), med.name])),
      });
    }
    setTimeout(() => setJustTakenMed(null), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 animate-fadeIn">
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[94vh] flex flex-col overflow-hidden border border-slate-200"
        id="pressure-advice-modal"
      >
        {/* Шапка модального вікна */}
        <div className="px-5 py-4 border-b border-slate-200 bg-gradient-to-r from-rose-600 to-indigo-700 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-white/20 backdrop-blur-md rounded-xl text-white shrink-0">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-lg font-bold text-white leading-tight">
                  Порада щодо тиску та ліків
                </h3>
                <span className="bg-white/20 text-white text-[11px] font-semibold px-2 py-0.5 rounded-full">
                  Пацієнт: {profile.name}
                </span>
              </div>
              <p className="text-xs text-rose-100 mt-0.5">
                Порівняння показників з віковою нормою ({profile.age} р.) та персональні рекомендації
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-2 rounded-xl hover:bg-white/10 transition-colors"
            title="Закрити"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Перемикач аналізованого заміру */}
        <div className="bg-slate-100 border-b border-slate-200 px-5 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => setUseCustomValues(false)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                !useCustomValues && latestReading
                  ? 'bg-rose-600 text-white shadow-2xs'
                  : 'bg-white text-slate-700 hover:bg-slate-200'
              }`}
            >
              {latestReading ? (
                <>Останній замір ({latestReading.systolic}/{latestReading.diastolic})</>
              ) : (
                'Немає замірів'
              )}
            </button>

            <button
              type="button"
              onClick={() => setUseCustomValues(true)}
              className={`inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                useCustomValues || !latestReading
                  ? 'bg-rose-600 text-white shadow-2xs'
                  : 'bg-white text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Sliders className="w-3.5 h-3.5 mr-1" />
              Перевірити інше значення
            </button>
          </div>

          {/* Інтерактивні селектори */}
          {(useCustomValues || !latestReading) && (
            <div className="flex items-center space-x-3 bg-white px-3 py-1 rounded-xl border border-slate-300 text-xs">
              <div className="flex items-center space-x-1">
                <span className="font-semibold text-slate-500">SYS:</span>
                <input
                  type="number"
                  min="70"
                  max="240"
                  value={customSys}
                  onChange={(e) => setCustomSys(Number(e.target.value) || 120)}
                  className="w-12 text-center font-bold text-slate-900 border-b border-rose-400 focus:outline-none"
                />
              </div>
              <span className="text-slate-400">/</span>
              <div className="flex items-center space-x-1">
                <span className="font-semibold text-slate-500">DIA:</span>
                <input
                  type="number"
                  min="40"
                  max="140"
                  value={customDia}
                  onChange={(e) => setCustomDia(Number(e.target.value) || 80)}
                  className="w-12 text-center font-bold text-slate-900 border-b border-rose-400 focus:outline-none"
                />
              </div>
              <span className="text-slate-400">•</span>
              <div className="flex items-center space-x-1">
                <span className="font-semibold text-slate-500">Пульс:</span>
                <input
                  type="number"
                  min="40"
                  max="200"
                  value={customPulse}
                  onChange={(e) => setCustomPulse(Number(e.target.value) || 70)}
                  className="w-12 text-center font-bold text-slate-900 border-b border-rose-400 focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>

        {/* Навігаційні таби всередині модалки */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-5 gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('comparison')}
            className={`py-3 px-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap flex items-center ${
              activeTab === 'comparison'
                ? 'border-rose-600 text-rose-600 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Activity className="w-3.5 h-3.5 mr-1.5" />
            1. Порівняння з нормою
          </button>
          <button
            onClick={() => setActiveTab('meds')}
            className={`py-3 px-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap flex items-center ${
              activeTab === 'meds'
                ? 'border-rose-600 text-rose-600 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Pill className="w-3.5 h-3.5 mr-1.5" />
            2. Що пити / Ліки
          </button>
          <button
            onClick={() => setActiveTab('firstaid')}
            className={`py-3 px-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap flex items-center ${
              activeTab === 'firstaid'
                ? 'border-rose-600 text-rose-600 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Heart className="w-3.5 h-3.5 mr-1.5" />
            3. Перша допомога без таблеток
          </button>
          <button
            onClick={() => setActiveTab('guide')}
            className={`py-3 px-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap flex items-center ${
              activeTab === 'guide'
                ? 'border-rose-600 text-rose-600 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Info className="w-3.5 h-3.5 mr-1.5" />
            4. Довідник препаратів
          </button>
        </div>

        {/* Тіло модального вікна */}
        <div className="p-5 overflow-y-auto flex-1 space-y-5 text-slate-800 text-xs sm:text-sm">
          {/* Блок швидкого вердикту */}
          <div
            className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              classification.color === 'red'
                ? 'bg-red-50 border-red-300 text-red-950'
                : classification.color === 'yellow'
                ? 'bg-amber-50 border-amber-300 text-amber-950'
                : classification.color === 'blue'
                ? 'bg-sky-50 border-sky-300 text-sky-950'
                : 'bg-emerald-50 border-emerald-300 text-emerald-950'
            }`}
          >
            <div className="flex items-start space-x-3">
              <div
                className={`p-2.5 rounded-xl text-white shrink-0 mt-0.5 ${
                  classification.color === 'red'
                    ? 'bg-red-600'
                    : classification.color === 'yellow'
                    ? 'bg-amber-500'
                    : classification.color === 'blue'
                    ? 'bg-sky-500'
                    : 'bg-emerald-600'
                }`}
              >
                {classification.color === 'red' && <AlertOctagon className="w-6 h-6" />}
                {classification.color === 'yellow' && <Pill className="w-6 h-6" />}
                {classification.color === 'blue' && <ArrowDownCircle className="w-6 h-6" />}
                {classification.color === 'green' && <CheckCircle2 className="w-6 h-6" />}
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-extrabold text-sm sm:text-base">
                    {classification.title}
                  </span>
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full text-white ${
                      classification.color === 'red'
                        ? 'bg-red-600'
                        : classification.color === 'yellow'
                        ? 'bg-amber-600'
                        : classification.color === 'blue'
                        ? 'bg-sky-600'
                        : 'bg-emerald-600'
                    }`}
                  >
                    {classification.badge}
                  </span>
                </div>
                <p className="text-xs mt-1 font-medium opacity-90 leading-relaxed">
                  {classification.actionRequired}
                </p>
              </div>
            </div>

            {classification.color === 'red' && (
              <a
                href="tel:103"
                className="inline-flex items-center justify-center bg-red-600 hover:bg-red-700 text-white font-bold text-xs px-3.5 py-2 rounded-lg shadow-sm shrink-0 whitespace-nowrap"
              >
                <PhoneCall className="w-4 h-4 mr-1.5" />
                Виклик 103 (Швидка)
              </a>
            )}
          </div>

          {/* ВКЛАДКА 1: ПОРІВНЯННЯ З НОРМОЮ */}
          {activeTab === 'comparison' && (
            <div className="space-y-5 animate-fadeIn">
              {/* Порівняльна сітка карток */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* 1. SYS */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                  <div className="flex justify-between items-center text-slate-500 text-xs mb-1">
                    <span className="font-bold">Верхній (SYS)</span>
                    <span>Норма: {targetSysMin}–{targetSysMax}</span>
                  </div>
                  <div className="text-2xl font-black text-slate-900 flex items-baseline justify-between">
                    <span>{currentSys} <span className="text-xs font-normal text-slate-500">мм</span></span>
                    {sysDiffMax > 0 ? (
                      <span className="text-xs font-bold text-red-600 flex items-center">
                        <TrendingUp className="w-3.5 h-3.5 mr-0.5" /> +{sysDiffMax} вище
                      </span>
                    ) : sysDiffMin > 0 ? (
                      <span className="text-xs font-bold text-sky-600 flex items-center">
                        <TrendingDown className="w-3.5 h-3.5 mr-0.5" /> -{sysDiffMin} нижче
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-emerald-600 flex items-center">
                        <Check className="w-3.5 h-3.5 mr-0.5" /> У нормі
                      </span>
                    )}
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full mt-2 overflow-hidden flex">
                    <div
                      className={`h-full transition-all ${
                        currentSys > 140 ? 'bg-red-500' : currentSys > 130 ? 'bg-amber-400' : currentSys < 100 ? 'bg-sky-400' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(10, ((currentSys - 60) / 140) * 100))}%` }}
                    />
                  </div>
                </div>

                {/* 2. DIA */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                  <div className="flex justify-between items-center text-slate-500 text-xs mb-1">
                    <span className="font-bold">Нижній (DIA)</span>
                    <span>Норма: {targetDiaMin}–{targetDiaMax}</span>
                  </div>
                  <div className="text-2xl font-black text-slate-900 flex items-baseline justify-between">
                    <span>{currentDia} <span className="text-xs font-normal text-slate-500">мм</span></span>
                    {diaDiffMax > 0 ? (
                      <span className="text-xs font-bold text-red-600 flex items-center">
                        <TrendingUp className="w-3.5 h-3.5 mr-0.5" /> +{diaDiffMax} вище
                      </span>
                    ) : diaDiffMin > 0 ? (
                      <span className="text-xs font-bold text-sky-600 flex items-center">
                        <TrendingDown className="w-3.5 h-3.5 mr-0.5" /> -{diaDiffMin} нижче
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-emerald-600 flex items-center">
                        <Check className="w-3.5 h-3.5 mr-0.5" /> У нормі
                      </span>
                    )}
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full mt-2 overflow-hidden flex">
                    <div
                      className={`h-full transition-all ${
                        currentDia > 90 ? 'bg-red-500' : currentDia > 85 ? 'bg-amber-400' : currentDia < 60 ? 'bg-sky-400' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(10, ((currentDia - 40) / 80) * 100))}%` }}
                    />
                  </div>
                </div>

                {/* 3. ПУЛЬС */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                  <div className="flex justify-between items-center text-slate-500 text-xs mb-1">
                    <span className="font-bold">Пульс (ЧСС)</span>
                    <span>ПТ: {pulsePressure} мм</span>
                  </div>
                  <div className="text-2xl font-black text-slate-900 flex items-baseline justify-between">
                    <span>{currentPulse} <span className="text-xs font-normal text-slate-500">уд/хв</span></span>
                    <span className={`text-xs font-bold ${
                      pulseInfo.color === 'green' ? 'text-emerald-600' : pulseInfo.color === 'yellow' ? 'text-amber-600' : 'text-red-600'
                    }`}>
                      {pulseInfo.text}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-2">
                    {pulsePressure > 60
                      ? '⚠️ Високий ПТ: ознака жорсткості судин'
                      : pulsePressure < 30
                      ? '⚠️ Низький ПТ: послаблення серцевого викиду'
                      : '✅ Пульсовий тиск в оптимальному діапазоні'}
                  </p>
                </div>
              </div>

              {/* Детальний аналіз віку та динаміки */}
              <div className="bg-indigo-50/70 border border-indigo-200 rounded-xl p-4 space-y-2.5">
                <h4 className="font-bold text-indigo-950 text-sm flex items-center">
                  <Info className="w-4 h-4 text-indigo-600 mr-1.5" />
                  Індивідуальний віковий контекст ({profile.age} років, {profile.gender === 'male' ? 'Чоловік' : 'Жінка'}):
                </h4>
                <p className="text-xs text-indigo-900 leading-relaxed">
                  {ageNorm.info.description} Для вашого віку оптимальний діапазон систолічного тиску становить <strong>{targetSysMin}–{targetSysMax} мм рт. ст.</strong>, діастолічного — <strong>{targetDiaMin}–{targetDiaMax} мм рт. ст.</strong>
                </p>

                {weeklyAvg && (
                  <div className="pt-2 border-t border-indigo-200/80 flex flex-wrap items-center justify-between gap-2 text-xs text-indigo-900 font-medium">
                    <span>
                      📊 Середнє за останні 7 днів: <strong>{weeklyAvg.sys}/{weeklyAvg.dia}</strong> (пульс {weeklyAvg.pulse}, замірів: {weeklyAvg.count})
                    </span>
                    <span className={currentSys > weeklyAvg.sys + 5 ? 'text-red-600 font-bold' : currentSys < weeklyAvg.sys - 5 ? 'text-sky-700 font-bold' : 'text-emerald-700 font-bold'}>
                      {currentSys > weeklyAvg.sys + 5
                        ? `▲ Поточний на ${currentSys - weeklyAvg.sys} мм вище середнього`
                        : currentSys < weeklyAvg.sys - 5
                        ? `▼ Поточний на ${weeklyAvg.sys - currentSys} мм нижче середнього`
                        : '≈ Відповідає вашій середній тижневій нормі'}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('meds')}
                  className="inline-flex items-center bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition-colors"
                >
                  <Pill className="w-4 h-4 mr-1.5" />
                  Перейти до аналізу ліків
                  <ChevronRight className="w-4 h-4 ml-1" />
                </button>
              </div>
            </div>
          )}

          {/* ВКЛАДКА 2: ЩО ПИТИ / ЛІКИ */}
          {activeTab === 'meds' && (
            <div className="space-y-5 animate-fadeIn">
              {/* Якщо тиск ВИСОКИЙ або КРИЗ */}
              {(currentSys >= 140 || currentDia >= 90) && (
                <div className="space-y-4">
                  <div className="p-4 bg-amber-50 border border-amber-300 rounded-xl">
                    <h4 className="font-bold text-amber-950 text-sm flex items-center mb-1">
                      <AlertTriangle className="w-4 h-4 text-amber-600 mr-1.5" />
                      Тиск підвищений ({currentSys}/{currentDia}). Що робити з ліками:
                    </h4>
                    <ul className="list-disc list-inside space-y-1 text-xs text-amber-900 leading-relaxed pl-1">
                      <li>
                        <strong>1. Перевірте планову базисну терапію:</strong> Чи прийняли ви ранкову/вечірню призначену таблетку від тиску? Якщо забули — прийміть призначену лікарем дозу.
                      </li>
                      {currentSys >= 160 && (
                        <li className="text-red-800 font-semibold">
                          <strong>2. При стрибку вище 160–170 мм:</strong> Якщо лікар прописав вам препарат швидкої допомоги (наприклад, Каптоприл 25 мг або Моксонідин 0.2 мг під язик) — прийміть його.
                        </li>
                      )}
                      <li>
                        <strong>3. Не пийте подвійну дозу відразу!</strong> Різке падіння тиску шкідливе для судин головного мозку.
                      </li>
                      <li>
                        <strong>4. Контроль через 30–40 хвилин:</strong> Обов'язково переміряйте тиск після спокою.
                      </li>
                    </ul>
                  </div>

                  {/* Список ліків пацієнта з профілю */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center">
                        <Pill className="w-3.5 h-3.5 text-rose-600 mr-1.5" />
                        Призначені ліки у профілі ({profile.name}):
                      </h4>
                      <button
                        onClick={onOpenMedicationsModal}
                        className="text-xs text-rose-600 font-bold hover:underline flex items-center"
                      >
                        <Plus className="w-3.5 h-3.5 mr-0.5" /> Додати / змінити
                      </button>
                    </div>

                    {profileMeds.length === 0 ? (
                      <div className="p-4 bg-slate-50 border border-dashed border-slate-300 rounded-xl text-center">
                        <p className="text-xs text-slate-600 mb-2">
                          У профілі ще не внесені призначені вам лікарем препарати.
                        </p>
                        <button
                          onClick={onOpenMedicationsModal}
                          className="inline-flex items-center bg-white border border-slate-300 text-slate-800 font-bold text-xs px-3 py-1.5 rounded-lg hover:bg-slate-100 shadow-2xs"
                        >
                          <Plus className="w-3.5 h-3.5 mr-1 text-rose-600" />
                          Заповнити мою аптечку
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {profileMeds.map((med) => (
                          <div
                            key={med.id}
                            className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between shadow-2xs"
                          >
                            <div>
                              <div className="flex items-center space-x-2">
                                <span className="font-bold text-slate-900 text-sm">{med.name}</span>
                                <span className="bg-slate-100 text-slate-700 text-[11px] px-2 py-0.5 rounded-md font-semibold">
                                  {med.dosage}
                                </span>
                                {med.purpose && (
                                  <span className="text-[11px] text-rose-600 font-medium">
                                    • {med.purpose}
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-500 mt-0.5">
                                Графік: {med.frequency} {med.notes && `(${med.notes})`}
                              </p>
                            </div>

                            <button
                              onClick={() => handleMarkMedTaken(med)}
                              className="inline-flex items-center bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold px-2.5 py-1.5 rounded-lg transition-colors"
                            >
                              <Check className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                              Відмітити прийом
                            </button>
                          </div>
                        ))}

                        {justTakenMed && (
                          <div className="p-2.5 bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-bold rounded-lg flex items-center animate-fadeIn">
                            <CheckCircle2 className="w-4 h-4 mr-2 text-emerald-700" />
                            Прийом препарату «{justTakenMed}» успішно зафіксовано!
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Якщо тиск НИЗЬКИЙ */}
              {currentSys < 100 && currentDia < 65 && (
                <div className="p-4 bg-sky-50 border border-sky-300 rounded-xl space-y-3">
                  <h4 className="font-bold text-sky-950 text-sm flex items-center">
                    <ArrowDownCircle className="w-5 h-5 text-sky-600 mr-2" />
                    Тиск знижений ({currentSys}/{currentDia}). Важливі правила:
                  </h4>
                  <div className="space-y-2 text-xs text-sky-900 leading-relaxed">
                    <p className="p-2 bg-red-100/70 border border-red-200 rounded-lg text-red-900 font-bold">
                      🛑 НЕ ПРИЙМАЙТЕ гіпотензивні (знижуючі тиск) таблетки! Пропустіть прийом до консультації з лікарем.
                    </p>
                    <ul className="list-disc list-inside space-y-1 pl-1">
                      <li><strong>Солодкий міцний чай або кава:</strong> Теплий чорний чай з цукром або чашка кави м'яко піднімуть тонус.</li>
                      <li><strong>Вода з дрібкою солі:</strong> Випийте 1–2 склянки чистої води (зневоднення часто знижує тиск).</li>
                      <li><strong>Адаптогени (за погодженням):</strong> Настоянка елеутерококу або лимонника (20–30 крапель).</li>
                      <li><strong>Положення тіла:</strong> Приляжте і покладіть подушку під ноги (ноги вище рівня голови).</li>
                    </ul>
                  </div>
                </div>
              )}

              {/* Якщо тиск У НОРМІ */}
              {currentSys >= 100 && currentSys < 140 && currentDia >= 65 && currentDia < 90 && (
                <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-xl space-y-2 text-emerald-950">
                  <h4 className="font-bold text-sm flex items-center">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 mr-2" />
                    Тиск відмінно компенсований ({currentSys}/{currentDia})
                  </h4>
                  <p className="text-xs text-emerald-900 leading-relaxed">
                    Ваша поточна схема медикаментів працює ідеально. <strong>Головне правило кардіології:</strong> не скасовуйте і не зменшуйте дозу таблеток самостійно, навіть якщо цифри тиску в нормі — саме завдяки регулярному прийому вони утримуються в безпечному коридорі!
                  </p>
                </div>
              )}

              {/* Кнопка переходу до довідника */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                <div>
                  <h5 className="font-bold text-slate-800 text-xs">Не знаєте групи препаратів?</h5>
                  <p className="text-[11px] text-slate-500">Перегляньте довідник основних кардіологічних засобів</p>
                </div>
                <button
                  onClick={() => setActiveTab('guide')}
                  className="bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 font-bold text-xs px-3 py-1.5 rounded-lg shadow-2xs"
                >
                  Відкрити гід по таблетках
                </button>
              </div>
            </div>
          )}

          {/* ВКЛАДКА 3: ПЕРША ДОПОМОГА БЕЗ ТАБЛЕТОК */}
          {activeTab === 'firstaid' && (
            <div className="space-y-3.5 animate-fadeIn">
              <h4 className="font-bold text-slate-900 text-sm">
                5 кроків невідкладної допомоги при дискомфорті та стрибку тиску:
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="flex items-center space-x-2 text-rose-600 font-bold text-xs mb-1">
                    <span className="w-5 h-5 bg-rose-100 rounded-full flex items-center justify-center text-rose-700">1</span>
                    <span>Зручна поза напівсидячи</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Сядьте в крісло з високою спинкою, опустіть ноги вниз. <em>Не лягайте горизонтально</em> при високому АТ, щоб не збільшувати приплив крові до голови.
                  </p>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="flex items-center space-x-2 text-indigo-600 font-bold text-xs mb-1">
                    <span className="w-5 h-5 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700">2</span>
                    <span>Дихальний антистрес</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Повільний вдих носом (4 сек) — затримка дихання (2 сек) — довгий спокійний видих через зімкнуті губи (6 сек). Повторіть 10–12 циклів.
                  </p>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="flex items-center space-x-2 text-amber-600 font-bold text-xs mb-1">
                    <span className="w-5 h-5 bg-amber-100 rounded-full flex items-center justify-center text-amber-700">3</span>
                    <span>Свіже повітря і вільний комір</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Розстебніть тугий комір, зніміть тісний ремінь, відкрийте вікно або кватирку для вільного припливу кисню.
                  </p>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="flex items-center space-x-2 text-emerald-600 font-bold text-xs mb-1">
                    <span className="w-5 h-5 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700">4</span>
                    <span>Тепло до стоп (відволікаюча)</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Опустіть стопи або кисті в теплу воду (~38–40°C) на 10–15 хвилин. Це розширить периферичні судини та м'яко зніме спазм у голові.
                  </p>
                </div>
              </div>

              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900">
                <strong>💡 Контрольний замір:</strong> Проведіть повторне вимірювання рівно через 30 хвилин у тому ж спокійному положенні на тій самій руці.
              </div>
            </div>
          )}

          {/* ВКЛАДКА 4: ДОВІДНИК ПРЕПАРАТІВ */}
          {activeTab === 'guide' && (
            <div className="space-y-3 animate-fadeIn">
              <div className="p-3 bg-slate-100 rounded-xl text-xs text-slate-700">
                Основні групи сучасних кардіологічних препаратів першого ряду при артеріальній гіпертензії:
              </div>

              <div className="space-y-2.5">
                {/* 1. Сартани / ІАПФ */}
                <div className="p-3 bg-white border border-slate-200 rounded-xl">
                  <div className="flex items-center justify-between mb-1">
                    <h5 className="font-bold text-slate-900 text-xs flex items-center">
                      <ShieldAlert className="w-3.5 h-3.5 text-rose-600 mr-1.5" />
                      1. Сартани (БРА) та Інгібітори АПФ
                    </h5>
                    <span className="text-[10px] bg-rose-50 text-rose-700 font-bold px-2 py-0.5 rounded">Базовий захист</span>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    <strong>Приклади:</strong> Лозартан (Лоріста), Валсартан (Діован), Телмісартан, Периндоприл (Престаріум), Еналаприл.
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Блокують гормональний спазм судин, захищають серце, судини та нирки від перевантаження. Приймаються 1 раз на добу постійно.
                  </p>
                </div>

                {/* 2. Антагоністи кальцію */}
                <div className="p-3 bg-white border border-slate-200 rounded-xl">
                  <div className="flex items-center justify-between mb-1">
                    <h5 className="font-bold text-slate-900 text-xs flex items-center">
                      <Droplets className="w-3.5 h-3.5 text-indigo-600 mr-1.5" />
                      2. Антагоністи кальцію (Блокатори кальцієвих каналів)
                    </h5>
                    <span className="text-[10px] bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded">Зняття спазму</span>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    <strong>Приклади:</strong> Амлодипін (Норваск), Лерканідипін (Леркамен), Фелодипін.
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Прямо розслаблюють гладку мускулатуру артерій, особливо ефективні у літніх людей та при ізольованому високому верхньому тиску.
                  </p>
                </div>

                {/* 3. Бета-блокатори */}
                <div className="p-3 bg-white border border-slate-200 rounded-xl">
                  <div className="flex items-center justify-between mb-1">
                    <h5 className="font-bold text-slate-900 text-xs flex items-center">
                      <Heart className="w-3.5 h-3.5 text-red-600 mr-1.5" />
                      3. Бета-адреноблокатори
                    </h5>
                    <span className="text-[10px] bg-red-50 text-red-700 font-bold px-2 py-0.5 rounded">Контроль пульсу</span>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    <strong>Приклади:</strong> Бісопролол (Конкор), Небіволол (Небілет), Метопролол.
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Знижують частоту серцевих скорочень (пульс) та силу ударів серця, незамінні при тахікардії, ішемічній хворобі та стресах.
                  </p>
                </div>

                {/* 4. Діуретики */}
                <div className="p-3 bg-white border border-slate-200 rounded-xl">
                  <div className="flex items-center justify-between mb-1">
                    <h5 className="font-bold text-slate-900 text-xs flex items-center">
                      <Droplets className="w-3.5 h-3.5 text-sky-600 mr-1.5" />
                      4. Тіазидні діуретики (Сечогінні)
                    </h5>
                    <span className="text-[10px] bg-sky-50 text-sky-700 font-bold px-2 py-0.5 rounded">Виведення солі</span>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    <strong>Приклади:</strong> Індапамід (Арифон), Гідрохлоротіазид (Гіпотіазид).
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Видаляють надлишкову сіль та воду з судинного русла, зменшуючи об'єм циркулюючої крові.
                  </p>
                </div>

                {/* 5. Швидка допомога */}
                <div className="p-3 bg-rose-50/80 border border-rose-200 rounded-xl">
                  <div className="flex items-center justify-between mb-1">
                    <h5 className="font-bold text-rose-950 text-xs flex items-center">
                      <AlertOctagon className="w-3.5 h-3.5 text-rose-600 mr-1.5" />
                      5. Препарати екстреної допомоги (При кризі)
                    </h5>
                    <span className="text-[10px] bg-rose-600 text-white font-bold px-2 py-0.5 rounded">Суворо за лікарем</span>
                  </div>
                  <p className="text-[11px] text-rose-900">
                    <strong>Приклади:</strong> Каптоприл (25 мг під язик), Моксонідин (Фізіотенз 0.2–0.4 мг).
                  </p>
                  <p className="text-[11px] text-rose-800 mt-0.5">
                    Застосовуються тільки для купірування раптового різкого підйому тиску, не для постійного щоденного курсового лікування.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Важливий юридичний та медичний дисклеймер */}
          <div className="p-3 bg-slate-100 border border-slate-200 rounded-xl text-[11px] text-slate-600 flex items-start space-x-2">
            <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Медичне застереження:</strong> Цей розділ має інформаційно-довідковий характер для самоконтролю. Конкретний підбір лікарських засобів, комбінацій та їх дозувань повинен здійснюватися виключно вашим лікуючим лікарем або лікарем-кардіологом. При ознаках інсульту або інфаркту (оніміння обличчя/руки, давлючий біль за грудиною) негайно викликайте 103/112!
            </p>
          </div>
        </div>

        {/* Підвал */}
        <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <button
            type="button"
            onClick={onOpenMedicationsModal}
            className="inline-flex items-center text-xs font-bold text-rose-600 hover:text-rose-800"
          >
            <Pill className="w-4 h-4 mr-1.5" />
            Управління моїми ліками
          </button>

          <button
            type="button"
            onClick={onClose}
            className="bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-xs transition-colors"
          >
            Зрозуміло, закрити
          </button>
        </div>
      </div>
    </div>
  );
};
