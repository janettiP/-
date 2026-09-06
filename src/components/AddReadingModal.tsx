import React, { useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Heart,
  Pill,
  Clock,
  Calendar,
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Sparkles,
} from 'lucide-react';
import { BpReading, Medication, UserProfile } from '../types';
import { classifyBloodPressure, getTimeOfDay } from '../utils/bloodPressureUtils';

interface AddReadingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (reading: Omit<BpReading, 'id'>) => void;
  activeProfile: UserProfile;
  allProfiles?: UserProfile[];
  onSelectProfile?: (id: string) => void;
  medications: Medication[];
  initialData?: BpReading | null;
}

const COMMON_SYMPTOMS = [
  'Відмінне самопочуття',
  'Головний біль',
  'Шум у вухах',
  'Запаморочення',
  'Тяжкість у потилиці',
  'Біль у серці / грудях',
  'Мушки перед очима',
  'Слабкість / млявість',
  'Тривога / хвилювання',
  'Метеочутливість',
];

export const AddReadingModal: React.FC<AddReadingModalProps> = ({
  isOpen,
  onClose,
  onSave,
  activeProfile,
  allProfiles,
  onSelectProfile,
  medications,
  initialData,
}) => {
  const [systolic, setSystolic] = useState<number>(initialData?.systolic || 120);
  const [diastolic, setDiastolic] = useState<number>(initialData?.diastolic || 80);
  const [pulse, setPulse] = useState<number>(initialData?.pulse || 72);
  const [hand, setHand] = useState<'left' | 'right'>(initialData?.hand || 'left');
  const [takenMedication, setTakenMedication] = useState<boolean>(
    initialData?.takenMedication || false
  );
  const [medicationsTaken, setMedicationsTaken] = useState<string[]>(
    initialData?.medicationsTaken || []
  );
  const [symptoms, setSymptoms] = useState<string[]>(initialData?.symptoms || []);
  const [notes, setNotes] = useState<string>(initialData?.notes || '');
  
  // Дата та час
  const initialDate = initialData ? new Date(initialData.timestamp) : new Date();
  const [dateStr, setDateStr] = useState<string>(
    initialDate.toISOString().split('T')[0]
  );
  const [timeStr, setTimeStr] = useState<string>(
    initialDate.toTimeString().substring(0, 5)
  );

  if (!isOpen) return null;

  const currentClassification = classifyBloodPressure(systolic, diastolic);

  const handleQuickPreset = (sys: number, dia: number) => {
    setSystolic(sys);
    setDiastolic(dia);
  };

  const toggleSymptom = (sym: string) => {
    if (sym === 'Відмінне самопочуття') {
      if (symptoms.includes(sym)) {
        setSymptoms([]);
      } else {
        setSymptoms([sym]);
      }
      return;
    }

    const filtered = symptoms.filter((s) => s !== 'Відмінне самопочуття');
    if (filtered.includes(sym)) {
      setSymptoms(filtered.filter((s) => s !== sym));
    } else {
      setSymptoms([...filtered, sym]);
    }
  };

  const toggleMed = (medName: string) => {
    if (medicationsTaken.includes(medName)) {
      setMedicationsTaken(medicationsTaken.filter((m) => m !== medName));
    } else {
      setMedicationsTaken([...medicationsTaken, medName]);
      setTakenMedication(true);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const [year, month, day] = dateStr.split('-').map(Number);
    const [hours, minutes] = timeStr.split(':').map(Number);
    const combinedDate = new Date(year, month - 1, day, hours, minutes);

    onSave({
      profileId: activeProfile.id,
      timestamp: combinedDate.toISOString(),
      systolic: Number(systolic),
      diastolic: Number(diastolic),
      pulse: Number(pulse),
      hand,
      takenMedication: takenMedication || medicationsTaken.length > 0,
      medicationsTaken,
      symptoms,
      notes: notes.trim(),
      timeOfDay: getTimeOfDay(combinedDate),
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200"
        id="modal-add-reading"
      >
        {/* Заголовок модального вікна */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center">
              <Heart className="w-5 h-5 text-rose-600 mr-2" />
              {initialData ? 'Редагувати замір' : 'Новий запис тиску'}
            </h3>
            <div className="flex items-center space-x-2 mt-0.5">
              <span className="text-xs text-slate-500">Запис для:</span>
              {allProfiles && onSelectProfile && allProfiles.length > 1 ? (
                <select
                  value={activeProfile.id}
                  onChange={(e) => onSelectProfile(e.target.value)}
                  className="text-xs font-bold text-rose-950 bg-rose-50 border border-rose-200 rounded-md px-2 py-0.5 cursor-pointer focus:outline-none"
                >
                  {allProfiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      👤 {p.name} ({p.age} р.)
                    </option>
                  ))}
                </select>
              ) : (
                <span className="text-xs font-bold text-slate-800 bg-slate-200/80 px-2 py-0.5 rounded-md">
                  👤 {activeProfile.name} ({activeProfile.age} р.)
                </span>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Форма */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-5 flex-1">
          {/* Індикатор статусу в реальному часі */}
          <div
            className={`p-3.5 rounded-xl border flex items-center space-x-3 transition-colors ${
              currentClassification.color === 'red'
                ? 'bg-red-50 border-red-300 text-red-900'
                : currentClassification.color === 'yellow'
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : currentClassification.color === 'blue'
                ? 'bg-sky-50 border-sky-300 text-sky-900'
                : 'bg-emerald-50 border-emerald-300 text-emerald-900'
            }`}
          >
            {currentClassification.color === 'red' ? (
              <AlertOctagon className="w-6 h-6 text-red-600 shrink-0" />
            ) : currentClassification.color === 'yellow' ? (
              <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0" />
            ) : (
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
            )}
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-sm">{currentClassification.title}</span>
                <span
                  className={`text-[11px] font-extrabold px-2 py-0.5 rounded-md ${
                    currentClassification.color === 'red'
                      ? 'bg-red-600 text-white'
                      : currentClassification.color === 'yellow'
                      ? 'bg-amber-500 text-white'
                      : currentClassification.color === 'blue'
                      ? 'bg-sky-600 text-white'
                      : 'bg-emerald-600 text-white'
                  }`}
                >
                  {currentClassification.badge}
                </span>
              </div>
              <p className="text-xs mt-0.5 opacity-90">{currentClassification.subtitle}</p>
            </div>
          </div>

          {/* Блок введення тиску: Верхній (SYS) та Нижній (DIA) */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {/* Верхній (Систолічний) */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-center">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Верхній (SYS)
              </label>
              <div className="flex items-center justify-center space-x-1 my-1">
                <button
                  type="button"
                  onClick={() => setSystolic((v) => Math.max(60, v - 1))}
                  className="w-8 h-8 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 flex items-center justify-center font-bold text-slate-700 shadow-2xs"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  type="number"
                  min="50"
                  max="260"
                  value={systolic}
                  onChange={(e) => setSystolic(Number(e.target.value))}
                  className="w-20 text-3xl font-black text-center text-slate-900 bg-transparent focus:outline-none focus:ring-2 focus:ring-rose-500 rounded-lg py-1"
                  required
                />
                <button
                  type="button"
                  onClick={() => setSystolic((v) => Math.min(260, v + 1))}
                  className="w-8 h-8 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 flex items-center justify-center font-bold text-slate-700 shadow-2xs"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <span className="text-[11px] text-slate-500">мм рт. ст.</span>
              <div className="flex justify-center space-x-1 mt-2">
                <button
                  type="button"
                  onClick={() => setSystolic((v) => v - 5)}
                  className="text-[10px] bg-white border border-slate-200 px-2 py-0.5 rounded text-slate-600 hover:bg-slate-100"
                >
                  -5
                </button>
                <button
                  type="button"
                  onClick={() => setSystolic((v) => v + 5)}
                  className="text-[10px] bg-white border border-slate-200 px-2 py-0.5 rounded text-slate-600 hover:bg-slate-100"
                >
                  +5
                </button>
              </div>
            </div>

            {/* Нижній (Діастолічний) */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-center">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Нижній (DIA)
              </label>
              <div className="flex items-center justify-center space-x-1 my-1">
                <button
                  type="button"
                  onClick={() => setDiastolic((v) => Math.max(40, v - 1))}
                  className="w-8 h-8 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 flex items-center justify-center font-bold text-slate-700 shadow-2xs"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  type="number"
                  min="30"
                  max="180"
                  value={diastolic}
                  onChange={(e) => setDiastolic(Number(e.target.value))}
                  className="w-20 text-3xl font-black text-center text-slate-900 bg-transparent focus:outline-none focus:ring-2 focus:ring-rose-500 rounded-lg py-1"
                  required
                />
                <button
                  type="button"
                  onClick={() => setDiastolic((v) => Math.min(180, v + 1))}
                  className="w-8 h-8 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 flex items-center justify-center font-bold text-slate-700 shadow-2xs"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <span className="text-[11px] text-slate-500">мм рт. ст.</span>
              <div className="flex justify-center space-x-1 mt-2">
                <button
                  type="button"
                  onClick={() => setDiastolic((v) => v - 5)}
                  className="text-[10px] bg-white border border-slate-200 px-2 py-0.5 rounded text-slate-600 hover:bg-slate-100"
                >
                  -5
                </button>
                <button
                  type="button"
                  onClick={() => setDiastolic((v) => v + 5)}
                  className="text-[10px] bg-white border border-slate-200 px-2 py-0.5 rounded text-slate-600 hover:bg-slate-100"
                >
                  +5
                </button>
              </div>
            </div>
          </div>

          {/* Швидкі пресети */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-slate-600">Швидкий вибір:</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { s: 115, d: 75, l: '115/75 (Оптимально)' },
                { s: 120, d: 80, l: '120/80 (Норма)' },
                { s: 130, d: 85, l: '130/85 (Підвищ. норма)' },
                { s: 140, d: 90, l: '140/90 (1 ступінь)' },
                { s: 155, d: 95, l: '155/95 (Підвищений)' },
                { s: 170, d: 105, l: '170/105 (Критичний)' },
              ].map((p) => (
                <button
                  key={p.l}
                  type="button"
                  onClick={() => handleQuickPreset(p.s, p.d)}
                  className={`text-xs px-2.5 py-1 rounded-md border font-medium transition-colors ${
                    systolic === p.s && diastolic === p.d
                      ? 'bg-slate-800 text-white border-slate-800'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {p.l}
                </button>
              ))}
            </div>
          </div>

          {/* Пульс та Рука */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Пульс */}
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center">
                <Heart className="w-3.5 h-3.5 text-rose-500 mr-1" />
                Пульс (уд/хв)
              </label>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setPulse((p) => Math.max(35, p - 1))}
                  className="w-7 h-7 rounded bg-white border border-slate-300 flex items-center justify-center font-bold text-slate-600"
                >
                  -
                </button>
                <input
                  type="number"
                  min="30"
                  max="220"
                  value={pulse}
                  onChange={(e) => setPulse(Number(e.target.value))}
                  className="flex-1 text-center font-bold text-lg text-slate-900 bg-white border border-slate-200 rounded-lg py-1"
                  required
                />
                <button
                  type="button"
                  onClick={() => setPulse((p) => Math.min(220, p + 1))}
                  className="w-7 h-7 rounded bg-white border border-slate-300 flex items-center justify-center font-bold text-slate-600"
                >
                  +
                </button>
              </div>
            </div>

            {/* Рука вимірювання */}
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Рука для вимірювання
              </label>
              <div className="grid grid-cols-2 gap-2 mt-1">
                <button
                  type="button"
                  onClick={() => setHand('left')}
                  className={`py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                    hand === 'left'
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Ліва рука
                </button>
                <button
                  type="button"
                  onClick={() => setHand('right')}
                  className={`py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                    hand === 'right'
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Права рука
                </button>
              </div>
            </div>
          </div>

          {/* Дата та час */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center">
                <Calendar className="w-3.5 h-3.5 text-slate-400 mr-1" />
                Дата
              </label>
              <input
                type="date"
                value={dateStr}
                onChange={(e) => setDateStr(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-medium text-slate-800"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center">
                <Clock className="w-3.5 h-3.5 text-slate-400 mr-1" />
                Час
              </label>
              <input
                type="time"
                value={timeStr}
                onChange={(e) => setTimeStr(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-medium text-slate-800"
                required
              />
            </div>
          </div>

          {/* Прийом ліків */}
          <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3.5">
            <div className="flex items-center justify-between">
              <label className="flex items-center space-x-2 text-xs font-bold text-amber-950 cursor-pointer">
                <input
                  type="checkbox"
                  checked={takenMedication || medicationsTaken.length > 0}
                  onChange={(e) => setTakenMedication(e.target.checked)}
                  className="rounded border-amber-400 text-amber-600 focus:ring-amber-500 w-4 h-4"
                />
                <Pill className="w-4 h-4 text-amber-600" />
                <span>Чи приймалися ліки перед заміром?</span>
              </label>
            </div>

            {/* Вибір із призначених препаратів */}
            {medications.length > 0 && (
              <div className="mt-2.5 pt-2 border-t border-amber-200/70">
                <p className="text-[11px] font-semibold text-amber-900 mb-1.5">
                  Позначте прийняті препарати:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {medications.map((med) => {
                    const isSelected = medicationsTaken.includes(med.name);
                    return (
                      <button
                        key={med.id}
                        type="button"
                        onClick={() => toggleMed(med.name)}
                        className={`text-xs px-2.5 py-1 rounded-md border font-medium transition-colors ${
                          isSelected
                            ? 'bg-amber-600 text-white border-amber-600 shadow-2xs'
                            : 'bg-white text-amber-950 border-amber-300 hover:bg-amber-100'
                        }`}
                      >
                        {isSelected ? '✓ ' : '+ '}
                        {med.name} {med.dosage && `(${med.dosage})`}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Самопочуття та симптоми */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Самопочуття та симптоми (оберіть за наявності):
            </label>
            <div className="flex flex-wrap gap-1.5">
              {COMMON_SYMPTOMS.map((sym) => {
                const isSelected = symptoms.includes(sym);
                const isPositive = sym === 'Відмінне самопочуття';
                return (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => toggleSymptom(sym)}
                    className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                      isSelected
                        ? isPositive
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-rose-600 text-white border-rose-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {isSelected ? '✓ ' : ''}
                    {sym}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Нотатка */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Нотатка (стрес, погода, фізичне навантаження, їжа):
            </label>
            <input
              type="text"
              placeholder="Наприклад: після ранкової прогулянки, випив чай"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-rose-500"
            />
          </div>

          {/* Нижні кнопки */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Скасувати
            </button>
            <button
              type="submit"
              id="btn-save-reading-submit"
              className="px-5 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-sm transition-all flex items-center"
            >
              <Heart className="w-4 h-4 mr-1.5 fill-white" />
              {initialData ? 'Зберегти зміни' : 'Записати до щоденника'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
