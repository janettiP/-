import React, { useState } from 'react';
import {
  X,
  User,
  ShieldCheck,
  Heart,
  Plus,
  Trash2,
  Users,
  Save,
  CheckCircle2,
  Info,
  Activity,
} from 'lucide-react';
import { Gender, UserProfile } from '../types';
import { calculateBmi, getNormsForAge, AGE_NORMS_TABLE } from '../utils/bloodPressureUtils';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeProfile: UserProfile;
  allProfiles: UserProfile[];
  onSaveProfile: (profile: UserProfile) => void;
  onCreateNewProfile: (name: string, age: number, gender: Gender) => void;
  onSelectProfile: (id: string) => void;
  onDeleteProfile: (id: string) => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  activeProfile,
  allProfiles,
  onSaveProfile,
  onCreateNewProfile,
  onSelectProfile,
  onDeleteProfile,
}) => {
  const [name, setName] = useState<string>(activeProfile.name);
  const [age, setAge] = useState<number>(activeProfile.age);
  const [gender, setGender] = useState<Gender>(activeProfile.gender);
  const [heightCm, setHeightCm] = useState<number | undefined>(activeProfile.heightCm);
  const [weightKg, setWeightKg] = useState<number | undefined>(activeProfile.weightKg);

  const [targetSysMin, setTargetSysMin] = useState<number>(activeProfile.targetSysMin);
  const [targetSysMax, setTargetSysMax] = useState<number>(activeProfile.targetSysMax);
  const [targetDiaMin, setTargetDiaMin] = useState<number>(activeProfile.targetDiaMin);
  const [targetDiaMax, setTargetDiaMax] = useState<number>(activeProfile.targetDiaMax);

  const [allergies, setAllergies] = useState<string>(activeProfile.allergies || '');
  const [diagnosesText, setDiagnosesText] = useState<string>(
    (activeProfile.diagnoses || []).join(', ')
  );

  // Стан створення нового профілю
  const [isCreatingNew, setIsCreatingNew] = useState<boolean>(false);
  const [newProfileName, setNewProfileName] = useState<string>('');
  const [newProfileAge, setNewProfileAge] = useState<number>(60);
  const [newProfileGender, setNewProfileGender] = useState<Gender>('female');

  if (!isOpen) return null;

  const ageNorm = getNormsForAge(age, gender);
  const bmiInfo = calculateBmi(heightCm, weightKg);

  const handleApplyAgeNorms = () => {
    setTargetSysMin(ageNorm.sysMin);
    setTargetSysMax(ageNorm.sysMax);
    setTargetDiaMin(ageNorm.diaMin);
    setTargetDiaMax(ageNorm.diaMax);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const diagnoses = diagnosesText
      .split(',')
      .map((d) => d.trim())
      .filter(Boolean);

    onSaveProfile({
      ...activeProfile,
      name: name.trim() || 'Користувач',
      age: Number(age),
      gender,
      heightCm: heightCm ? Number(heightCm) : undefined,
      weightKg: weightKg ? Number(weightKg) : undefined,
      targetSysMin: Number(targetSysMin),
      targetSysMax: Number(targetSysMax),
      targetDiaMin: Number(targetDiaMin),
      targetDiaMax: Number(targetDiaMax),
      diagnoses,
      allergies: allergies.trim(),
      updatedAt: new Date().toISOString(),
    });

    onClose();
  };

  const handleCreateProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProfileName.trim()) return;
    onCreateNewProfile(newProfileName.trim(), newProfileAge, newProfileGender);
    setIsCreatingNew(false);
    setNewProfileName('');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200"
        id="modal-profile-settings"
      >
        {/* Заголовок */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center">
              <User className="w-5 h-5 text-rose-600 mr-2" />
              Профіль користувача та вікові норми
            </h3>
            <p className="text-xs text-slate-500">
              Налаштування віку, персональних коридорів тиску та списку профілів родини
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Тіло модалки */}
        <div className="p-5 overflow-y-auto space-y-6 flex-1">
          {/* Секція вибору/створення профілів */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-700 flex items-center">
                <Users className="w-4 h-4 text-slate-500 mr-1.5" />
                Усі профілі в додатку:
              </span>
              {!isCreatingNew && (
                <button
                  type="button"
                  onClick={() => setIsCreatingNew(true)}
                  className="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  Додати ще людину
                </button>
              )}
            </div>

            {/* Форма додавання нового профілю */}
            {isCreatingNew ? (
              <form onSubmit={handleCreateProfileSubmit} className="bg-white p-3 rounded-lg border border-rose-200 mb-2 space-y-3">
                <h4 className="text-xs font-bold text-rose-800">Створення нового профілю (наприклад: Мама, Бабуся)</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Ім'я профілю"
                    value={newProfileName}
                    onChange={(e) => setNewProfileName(e.target.value)}
                    className="text-xs bg-slate-50 border border-slate-200 rounded p-2"
                    required
                  />
                  <input
                    type="number"
                    placeholder="Вік (років)"
                    value={newProfileAge}
                    onChange={(e) => setNewProfileAge(Number(e.target.value))}
                    className="text-xs bg-slate-50 border border-slate-200 rounded p-2"
                    min="1"
                    max="120"
                    required
                  />
                  <select
                    value={newProfileGender}
                    onChange={(e) => setNewProfileGender(e.target.value as Gender)}
                    className="text-xs bg-slate-50 border border-slate-200 rounded p-2"
                  >
                    <option value="female">Жіноча</option>
                    <option value="male">Чоловіча</option>
                  </select>
                </div>
                <div className="flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setIsCreatingNew(false)}
                    className="text-xs px-3 py-1 text-slate-600 hover:bg-slate-100 rounded"
                  >
                    Скасувати
                  </button>
                  <button
                    type="submit"
                    className="text-xs px-3 py-1 bg-rose-600 text-white font-bold rounded hover:bg-rose-700"
                  >
                    Створити профіль
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex flex-wrap gap-2">
                {allProfiles.map((p) => {
                  const isActive = p.id === activeProfile.id;
                  return (
                    <div
                      key={p.id}
                      className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                        isActive
                          ? 'bg-rose-50 border-rose-400 text-rose-950 font-bold shadow-2xs'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectProfile(p.id)}
                        className="flex items-center"
                      >
                        <User className="w-3.5 h-3.5 mr-1.5 text-rose-500" />
                        <span>{p.name}</span>
                        <span className="text-[11px] text-slate-400 ml-1">({p.age} р.)</span>
                      </button>

                      {allProfiles.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onDeleteProfile(p.id)}
                          className="text-slate-300 hover:text-rose-600 ml-1 p-0.5"
                          title="Видалити цей профіль"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Форма редагування активного профілю */}
          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Ім'я користувача
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-medium text-slate-900"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Вік (років)
                </label>
                <input
                  type="number"
                  min="1"
                  max="120"
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold text-slate-900"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Стать
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as Gender)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-medium text-slate-900"
                >
                  <option value="female">Жіноча</option>
                  <option value="male">Чоловіча</option>
                </select>
              </div>
            </div>

            {/* Зріст, Вага, ІМТ */}
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Зріст (см)
                  </label>
                  <input
                    type="number"
                    min="50"
                    max="250"
                    placeholder="Наприклад: 168"
                    value={heightCm || ''}
                    onChange={(e) => setHeightCm(e.target.value ? Number(e.target.value) : undefined)}
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Вага (кг)
                  </label>
                  <input
                    type="number"
                    min="30"
                    max="250"
                    placeholder="Наприклад: 70"
                    value={weightKg || ''}
                    onChange={(e) => setWeightKg(e.target.value ? Number(e.target.value) : undefined)}
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Індекс маси тіла (ІМТ)
                  </label>
                  <div className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs flex items-center justify-between">
                    <span className="font-bold text-slate-800">
                      {bmiInfo.bmi ? `${bmiInfo.bmi} кг/м²` : '—'}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                        bmiInfo.color === 'green'
                          ? 'bg-emerald-100 text-emerald-800'
                          : bmiInfo.color === 'yellow'
                          ? 'bg-amber-100 text-amber-800'
                          : bmiInfo.color === 'red'
                          ? 'bg-rose-100 text-rose-800'
                          : 'text-slate-500'
                      }`}
                    >
                      {bmiInfo.label}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Вікові норми кардіології та індивідуальне налаштування */}
            <div className="bg-emerald-50/70 border border-emerald-300 rounded-xl p-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  <div>
                    <h4 className="text-xs font-bold text-emerald-950">
                      Рекомендована норма для віку {age} років:
                    </h4>
                    <p className="text-xs text-emerald-800 font-semibold">
                      {ageNorm.normText}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleApplyAgeNorms}
                  className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-lg shadow-2xs transition-colors self-start sm:self-auto"
                >
                  Застосувати норми ВООЗ
                </button>
              </div>

              <p className="text-[11px] text-emerald-800 mb-3 leading-relaxed">
                {ageNorm.info.description}
              </p>

              {/* Ручне коригування коридору тиску */}
              <div className="pt-3 border-t border-emerald-200 grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                <div>
                  <span className="block text-[10px] text-emerald-900 font-medium">SYS мін</span>
                  <input
                    type="number"
                    value={targetSysMin}
                    onChange={(e) => setTargetSysMin(Number(e.target.value))}
                    className="w-full bg-white border border-emerald-300 rounded p-1 text-xs font-bold text-center"
                  />
                </div>
                <div>
                  <span className="block text-[10px] text-emerald-900 font-medium">SYS макс</span>
                  <input
                    type="number"
                    value={targetSysMax}
                    onChange={(e) => setTargetSysMax(Number(e.target.value))}
                    className="w-full bg-white border border-emerald-300 rounded p-1 text-xs font-bold text-center"
                  />
                </div>
                <div>
                  <span className="block text-[10px] text-emerald-900 font-medium">DIA мін</span>
                  <input
                    type="number"
                    value={targetDiaMin}
                    onChange={(e) => setTargetDiaMin(Number(e.target.value))}
                    className="w-full bg-white border border-emerald-300 rounded p-1 text-xs font-bold text-center"
                  />
                </div>
                <div>
                  <span className="block text-[10px] text-emerald-900 font-medium">DIA макс</span>
                  <input
                    type="number"
                    value={targetDiaMax}
                    onChange={(e) => setTargetDiaMax(Number(e.target.value))}
                    className="w-full bg-white border border-emerald-300 rounded p-1 text-xs font-bold text-center"
                  />
                </div>
              </div>
            </div>

            {/* Медичні дані */}
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Діагнози та особливості (через кому):
                </label>
                <input
                  type="text"
                  placeholder="Наприклад: Гіпертонія 2 ст., Метеочутливість, ІХС"
                  value={diagnosesText}
                  onChange={(e) => setDiagnosesText(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Алергії на медикаменти:
                </label>
                <input
                  type="text"
                  placeholder="Наприклад: Немає / Пеніцилін, каптоприл..."
                  value={allergies}
                  onChange={(e) => setAllergies(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800"
                />
              </div>
            </div>

            {/* Кнопки */}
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
                className="px-5 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-sm transition-all flex items-center"
              >
                <Save className="w-4 h-4 mr-1.5" />
                Зберегти профіль
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
