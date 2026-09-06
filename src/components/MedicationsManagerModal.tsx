import React, { useState } from 'react';
import {
  X,
  Pill,
  Plus,
  Trash2,
  Edit2,
  Clock,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { Medication, UserProfile } from '../types';

interface MedicationsManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  medications: Medication[];
  activeProfile: UserProfile;
  onSaveMedication: (medication: Medication) => void;
  onDeleteMedication: (id: string) => void;
}

const COMMON_BP_MEDS = [
  { name: 'Лозартан', dose: '50 мг', purpose: 'Зниження АТ' },
  { name: 'Валсартан', dose: '80 мг', purpose: 'Зниження АТ' },
  { name: 'Амлодипін', dose: '5 мг', purpose: 'Судинорозширювальне' },
  { name: 'Бісопролол (Конкор)', dose: '5 мг', purpose: 'Контроль пульсу та АТ' },
  { name: 'Індапамід', dose: '1.5 мг', purpose: 'Сечогінний від тиску' },
  { name: 'Еналаприл', dose: '10 мг', purpose: 'Інгібітор АПФ' },
  { name: 'Каптоприл', dose: '25 мг', purpose: 'Екстрена допомога при кризі' },
  { name: 'Моксонідин (Фізіотенз)', dose: '0.2 мг', purpose: 'Швидка допомога при високому АТ' },
];

export const MedicationsManagerModal: React.FC<MedicationsManagerModalProps> = ({
  isOpen,
  onClose,
  medications,
  activeProfile,
  onSaveMedication,
  onDeleteMedication,
}) => {
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [editingMed, setEditingMed] = useState<Medication | null>(null);

  const [name, setName] = useState<string>('');
  const [dosage, setDosage] = useState<string>('');
  const [frequency, setFrequency] = useState<string>('Вранці 1 таб.');
  const [purpose, setPurpose] = useState<string>('Контроль тиску');
  const [timeOfDay, setTimeOfDay] = useState<('morning' | 'day' | 'evening' | 'night')[]>([
    'morning',
  ]);
  const [notes, setNotes] = useState<string>('');

  if (!isOpen) return null;

  const profileMeds = medications.filter((m) => m.profileId === activeProfile.id);

  const handleStartAdd = (preset?: { name: string; dose: string; purpose: string }) => {
    setEditingMed(null);
    if (preset) {
      setName(preset.name);
      setDosage(preset.dose);
      setPurpose(preset.purpose);
    } else {
      setName('');
      setDosage('');
      setPurpose('Контроль тиску');
    }
    setFrequency('Вранці 1 таб.');
    setTimeOfDay(['morning']);
    setNotes('');
    setIsAdding(true);
  };

  const handleStartEdit = (med: Medication) => {
    setEditingMed(med);
    setName(med.name);
    setDosage(med.dosage);
    setFrequency(med.frequency);
    setPurpose(med.purpose || '');
    setTimeOfDay(med.timeOfDay || ['morning']);
    setNotes(med.notes || '');
    setIsAdding(true);
  };

  const toggleTod = (tod: 'morning' | 'day' | 'evening' | 'night') => {
    if (timeOfDay.includes(tod)) {
      setTimeOfDay(timeOfDay.filter((t) => t !== tod));
    } else {
      setTimeOfDay([...timeOfDay, tod]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const medData: Medication = {
      id: editingMed ? editingMed.id : `med_${Date.now()}`,
      profileId: activeProfile.id,
      name: name.trim(),
      dosage: dosage.trim(),
      frequency: frequency.trim(),
      timeOfDay: timeOfDay.length > 0 ? timeOfDay : ['morning'],
      purpose: purpose.trim(),
      active: true,
      notes: notes.trim(),
    };

    onSaveMedication(medData);
    setIsAdding(false);
    setEditingMed(null);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200"
        id="modal-medications-manager"
      >
        {/* Заголовок */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center">
              <Pill className="w-5 h-5 text-amber-600 mr-2" />
              Мої таблетки та ліки
            </h3>
            <p className="text-xs text-slate-500">
              Список призначених препаратів для профілю: <span className="font-bold text-slate-700">{activeProfile.name}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Тіло */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {/* Форма додавання/редагування */}
          {isAdding ? (
            <form onSubmit={handleSubmit} className="bg-amber-50/60 border border-amber-300 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-amber-950 flex items-center">
                  <Pill className="w-4 h-4 mr-1 text-amber-700" />
                  {editingMed ? 'Редагувати препарат' : 'Нові ліки'}
                </h4>
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="text-xs text-slate-500 hover:text-slate-800"
                >
                  Скасувати
                </button>
              </div>

              {/* Популярні пресети */}
              {!editingMed && (
                <div>
                  <span className="block text-[11px] text-amber-900 font-semibold mb-1">
                    Швидкий вибір популярного засобу:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {COMMON_BP_MEDS.map((m) => (
                      <button
                        key={m.name}
                        type="button"
                        onClick={() => handleStartAdd(m)}
                        className="text-[10px] bg-white border border-amber-200 px-2 py-0.5 rounded text-amber-950 hover:bg-amber-100"
                      >
                        {m.name} ({m.dose})
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Назва препарату:
                  </label>
                  <input
                    type="text"
                    placeholder="Наприклад: Лозартан"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs text-slate-900"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Дозування:
                  </label>
                  <input
                    type="text"
                    placeholder="Наприклад: 50 мг / 1 таб."
                    value={dosage}
                    onChange={(e) => setDosage(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Як приймати:
                  </label>
                  <input
                    type="text"
                    placeholder="Вранці натщесерце / 2 рази на день"
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Призначення:
                  </label>
                  <input
                    type="text"
                    placeholder="Від тиску / Для пульсу / При кризі"
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs text-slate-900"
                  />
                </div>
              </div>

              {/* Час доби */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Час прийому протягом дня:
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'morning', label: '🌅 Ранок' },
                    { id: 'day', label: '☀️ День' },
                    { id: 'evening', label: '🌇 Вечір' },
                    { id: 'night', label: '🌙 На ніч / При кризі' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleTod(t.id as any)}
                      className={`text-xs px-2.5 py-1 rounded-md border transition-colors ${
                        timeOfDay.includes(t.id as any)
                          ? 'bg-amber-600 text-white border-amber-600 font-bold'
                          : 'bg-white text-slate-700 border-slate-200'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Нотатка */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Примітка лікаря:
                </label>
                <input
                  type="text"
                  placeholder="Запивати водою, не пропускати прийом"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs text-slate-900"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Скасувати
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-2xs"
                >
                  {editingMed ? 'Зберегти зміни' : 'Додати до списку'}
                </button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => handleStartAdd()}
              className="w-full py-2.5 border-2 border-dashed border-amber-300 hover:border-amber-500 bg-amber-50/50 hover:bg-amber-50 rounded-xl text-xs font-bold text-amber-900 flex items-center justify-center space-x-1.5 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Додати призначений препарат</span>
            </button>
          )}

          {/* Список препаратів */}
          <div className="space-y-2 pt-2">
            {profileMeds.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">
                У списку поки немає ліків. Додайте препарати, щоб швидко відзначати їх при вимірюванні тиску.
              </div>
            ) : (
              profileMeds.map((med) => (
                <div
                  key={med.id}
                  className="p-3.5 rounded-xl border border-slate-200 bg-white shadow-2xs flex items-center justify-between gap-3"
                >
                  <div className="flex items-start space-x-3">
                    <div className="p-2 bg-amber-100 text-amber-700 rounded-lg mt-0.5">
                      <Pill className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="font-bold text-xs text-slate-900">{med.name}</h4>
                        {med.dosage && (
                          <span className="bg-slate-100 text-slate-700 text-[10px] font-semibold px-2 py-0.5 rounded">
                            {med.dosage}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        {med.frequency} {med.purpose ? `• ${med.purpose}` : ''}
                      </p>
                      {med.notes && (
                        <p className="text-[10px] text-slate-400 italic mt-0.5">
                          «{med.notes}»
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => handleStartEdit(med)}
                      className="p-1 text-slate-400 hover:text-slate-700 rounded hover:bg-slate-100"
                      title="Редагувати"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteMedication(med.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50"
                      title="Видалити"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Підвал */}
        <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200/60 rounded-lg transition-colors"
          >
            Готово
          </button>
        </div>
      </div>
    </div>
  );
};
