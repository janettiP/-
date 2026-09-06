import React from 'react';
import {
  X,
  Printer,
  FileText,
  Heart,
  Activity,
  User,
  ShieldCheck,
  Pill,
} from 'lucide-react';
import { BpReading, Medication, UserProfile } from '../types';
import {
  classifyBloodPressure,
  formatRussianDateTime,
  getNormsForAge,
} from '../utils/bloodPressureUtils';

interface DoctorReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  readings: BpReading[];
  medications: Medication[];
}

export const DoctorReportModal: React.FC<DoctorReportModalProps> = ({
  isOpen,
  onClose,
  profile,
  readings,
  medications,
}) => {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const ageNorm = getNormsForAge(profile.age, profile.gender);

  // Розрахунок аналітики
  const total = readings.length;
  const avgSys = total ? Math.round(readings.reduce((a, b) => a + b.systolic, 0) / total) : 0;
  const avgDia = total ? Math.round(readings.reduce((a, b) => a + b.diastolic, 0) / total) : 0;
  const avgPulse = total ? Math.round(readings.reduce((a, b) => a + b.pulse, 0) / total) : 0;

  const morningReadings = readings.filter((r) => r.timeOfDay === 'morning');
  const eveningReadings = readings.filter((r) => r.timeOfDay === 'evening');

  const avgMorningSys = morningReadings.length
    ? Math.round(morningReadings.reduce((a, b) => a + b.systolic, 0) / morningReadings.length)
    : '—';
  const avgMorningDia = morningReadings.length
    ? Math.round(morningReadings.reduce((a, b) => a + b.diastolic, 0) / morningReadings.length)
    : '—';

  const avgEveningSys = eveningReadings.length
    ? Math.round(eveningReadings.reduce((a, b) => a + b.systolic, 0) / eveningReadings.length)
    : '—';
  const avgEveningDia = eveningReadings.length
    ? Math.round(eveningReadings.reduce((a, b) => a + b.diastolic, 0) / eveningReadings.length)
    : '—';

  const sortedReadings = [...readings].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200"
        id="modal-doctor-report"
      >
        {/* Заголовок */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50 print:hidden">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center">
              <FileText className="w-5 h-5 text-indigo-600 mr-2" />
              Звіт для лікаря-кардіолога / терапевта
            </h3>
            <p className="text-xs text-slate-500">
              Зведена виписка самоконтролю артеріального тиску
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3.5 py-2 rounded-lg shadow-xs transition-colors"
            >
              <Printer className="w-4 h-4 mr-1.5" />
              Друк / У PDF
            </button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200/60 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Бланк звіту */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1 print:p-0 print:overflow-visible">
          {/* Шапка медичного бланка */}
          <div className="border-b-2 border-slate-800 pb-4">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-xl font-bold text-slate-900 uppercase tracking-tight">
                  Щоденник самоконтролю артеріального тиску
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Пацієнт: <strong className="text-slate-900">{profile.name}</strong>, {profile.age} років ({profile.gender === 'male' ? 'Чоловік' : 'Жінка'})
                </p>
              </div>
              <div className="text-right text-xs text-slate-500">
                <span>Дата формування: {new Date().toLocaleDateString('uk-UA')}</span>
              </div>
            </div>

            {/* Картка пацієнта */}
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-slate-50 p-3 rounded-lg border border-slate-200">
              <div>
                <span className="text-slate-500 block text-[10px]">Вікова норма:</span>
                <strong>{ageNorm.normText}</strong>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">Цільовий АТ:</span>
                <strong>{profile.targetSysMax}/{profile.targetDiaMin} мм рт. ст.</strong>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">Діагнози:</span>
                <span>{(profile.diagnoses || []).join(', ') || 'Гіпертензія'}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">Всього замірів:</span>
                <strong>{total}</strong>
              </div>
            </div>

            {/* Призначені препарати */}
            {medications.length > 0 && (
              <div className="mt-2 text-xs text-slate-700 bg-amber-50/60 p-2.5 rounded-lg border border-amber-200">
                <span className="font-bold text-amber-900">Базисна терапія (призначені ліки): </span>
                <span>
                  {medications
                    .map((m) => `${m.name} ${m.dosage || ''} (${m.frequency})`)
                    .join('; ')}
                </span>
              </div>
            )}
          </div>

          {/* Зведені показники */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
              Зведена статистика за період:
            </h4>
            <div className="grid grid-cols-3 gap-3 text-center text-xs">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-slate-500 block text-[11px]">Середнє загальне:</span>
                <span className="text-base font-black text-slate-900">
                  {avgSys} / {avgDia}
                </span>
                <span className="text-[10px] text-slate-500 block">Пульс: {avgPulse} уд/хв</span>
              </div>

              <div className="p-3 bg-amber-50/60 border border-amber-200 rounded-lg">
                <span className="text-amber-900 block text-[11px] font-semibold">Середнє ранкове:</span>
                <span className="text-base font-black text-amber-950">
                  {avgMorningSys} / {avgMorningDia}
                </span>
                <span className="text-[10px] text-amber-800 block">
                  ({morningReadings.length} замірів)
                </span>
              </div>

              <div className="p-3 bg-indigo-50/60 border border-indigo-200 rounded-lg">
                <span className="text-indigo-900 block text-[11px] font-semibold">Середнє вечірнє:</span>
                <span className="text-base font-black text-indigo-950">
                  {avgEveningSys} / {avgEveningDia}
                </span>
                <span className="text-[10px] text-indigo-800 block">
                  ({eveningReadings.length} замірів)
                </span>
              </div>
            </div>
          </div>

          {/* Таблиця вимірювань */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
              Хронологія вимірювань:
            </h4>
            <table className="w-full text-left text-xs border-collapse border border-slate-200">
              <thead>
                <tr className="bg-slate-100 text-slate-700">
                  <th className="border border-slate-200 p-2 font-bold">Дата і час</th>
                  <th className="border border-slate-200 p-2 font-bold text-center">SYS / DIA</th>
                  <th className="border border-slate-200 p-2 font-bold text-center">Пульс</th>
                  <th className="border border-slate-200 p-2 font-bold">Статус</th>
                  <th className="border border-slate-200 p-2 font-bold">Таблетки / Симптоми / Нотатки</th>
                </tr>
              </thead>
              <tbody>
                {sortedReadings.map((r) => {
                  const dt = formatRussianDateTime(r.timestamp);
                  const cat = classifyBloodPressure(r.systolic, r.diastolic);
                  const isRed = cat.color === 'red';
                  const isYellow = cat.color === 'yellow';

                  return (
                    <tr
                      key={r.id}
                      className={
                        isRed ? 'bg-red-50/70 font-semibold' : isYellow ? 'bg-amber-50/40' : ''
                      }
                    >
                      <td className="border border-slate-200 p-2 text-slate-800">
                        {dt.fullStr}
                      </td>
                      <td className="border border-slate-200 p-2 text-center font-bold text-slate-900 text-sm">
                        {r.systolic} / {r.diastolic}
                      </td>
                      <td className="border border-slate-200 p-2 text-center text-slate-700">
                        {r.pulse}
                      </td>
                      <td className="border border-slate-200 p-2">
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                            isRed
                              ? 'bg-red-600 text-white'
                              : isYellow
                              ? 'bg-amber-500 text-white'
                              : 'bg-emerald-100 text-emerald-900'
                          }`}
                        >
                          {cat.badge}
                        </span>
                      </td>
                      <td className="border border-slate-200 p-2 text-slate-600 text-[11px]">
                        {r.takenMedication && <span className="font-semibold text-amber-800 mr-1">💊 Прийнято</span>}
                        {r.symptoms.length > 0 && <span className="text-slate-800 mr-1">[{r.symptoms.join(', ')}]</span>}
                        {r.notes && <span className="italic">«{r.notes}»</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Місце для записів лікаря */}
          <div className="pt-4 border-t border-slate-200">
            <h4 className="text-xs font-bold text-slate-900 mb-1">
              Висновки лікаря / Корекція терапії:
            </h4>
            <div className="border border-dashed border-slate-300 rounded-lg h-24 p-2 text-xs text-slate-400">
              Місце для нотаток та рекомендацій лікуючого лікаря
            </div>
            <div className="flex justify-between items-center mt-6 text-xs text-slate-500">
              <span>Підпис лікаря: ____________________</span>
              <span>Дата: «____» ____________ 202__ р.</span>
            </div>
          </div>
        </div>

        {/* Підвал */}
        <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex justify-end space-x-2 print:hidden">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200/60 rounded-lg transition-colors"
          >
            Закрити
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors flex items-center"
          >
            <Printer className="w-4 h-4 mr-1.5" />
            Роздрукувати бланк
          </button>
        </div>
      </div>
    </div>
  );
};
