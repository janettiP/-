import React from 'react';
import {
  X,
  CheckCircle2,
  AlertTriangle,
  Heart,
  HelpCircle,
  Sparkles,
  Coffee,
  Armchair,
  VolumeX,
} from 'lucide-react';

interface MeasuringGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MeasuringGuideModal: React.FC<MeasuringGuideModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200"
        id="modal-measuring-guide"
      >
        {/* Заголовок */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center">
              <HelpCircle className="w-5 h-5 text-rose-600 mr-2" />
              Пам'ятка: Як правильно вимірювати тиск
            </h3>
            <p className="text-xs text-slate-500">
              Золоті правила точного вимірювання за рекомендаціями кардіологів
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
        <div className="p-5 overflow-y-auto space-y-4 flex-1 text-xs text-slate-700 leading-relaxed">
          {/* Пункт 1 */}
          <div className="flex items-start space-x-3 p-3 bg-rose-50/60 border border-rose-200 rounded-xl">
            <div className="p-2 bg-rose-600 text-white rounded-lg font-bold text-xs shrink-0">
              1
            </div>
            <div>
              <h4 className="font-bold text-rose-950 text-sm mb-0.5">
                5 хвилин повного спокою перед заміром
              </h4>
              <p className="text-rose-900">
                Сядьте спокійно за стіл за 5 хвилин до включення тонометра. Не робіть різких рухів, не хвилюйтеся, дайте пульсу та судинам стабілізуватися.
              </p>
            </div>
          </div>

          {/* Пункт 2 */}
          <div className="flex items-start space-x-3 p-3 bg-amber-50/60 border border-amber-200 rounded-xl">
            <div className="p-2 bg-amber-500 text-white rounded-lg font-bold text-xs shrink-0">
              2
            </div>
            <div>
              <h4 className="font-bold text-amber-950 text-sm mb-0.5">
                Виключіть каву, міцний чай та куріння за 40 хвилин
              </h4>
              <p className="text-amber-900">
                Кофеїн, нікотин, холодний душ та фізичні навантаження звужують судини та штучно завищують тиск на 10–25 мм рт. ст.
              </p>
            </div>
          </div>

          {/* Пункт 3 */}
          <div className="flex items-start space-x-3 p-3 bg-blue-50/60 border border-blue-200 rounded-xl">
            <div className="p-2 bg-blue-600 text-white rounded-lg font-bold text-xs shrink-0">
              3
            </div>
            <div>
              <h4 className="font-bold text-blue-950 text-sm mb-0.5">
                Правильна поза: спина на спинці, ноги на підлозі
              </h4>
              <p className="text-blue-900">
                Сядьте на стілець з підтримкою спини. Обидві ступні повинні рівно стояти на підлозі. <strong>Не схрещуйте ноги</strong> (схрещування підвищує систолічний тиск на 5–8 мм).
              </p>
            </div>
          </div>

          {/* Пункт 4 */}
          <div className="flex items-start space-x-3 p-3 bg-emerald-50/60 border border-emerald-200 rounded-xl">
            <div className="p-2 bg-emerald-600 text-white rounded-lg font-bold text-xs shrink-0">
              4
            </div>
            <div>
              <h4 className="font-bold text-emerald-950 text-sm mb-0.5">
                Манжета строго на рівні серця (2 см вище ліктя)
              </h4>
              <p className="text-emerald-900">
                Рука вільно лежить на столі долонею догори. Манжета накладається на плече так, щоб нижній край був на 2–3 см вище ліктьового згину. Манжета не повинна бути занадто вільною або передавлювати руку.
              </p>
            </div>
          </div>

          {/* Пункт 5 */}
          <div className="flex items-start space-x-3 p-3 bg-purple-50/60 border border-purple-200 rounded-xl">
            <div className="p-2 bg-purple-600 text-white rounded-lg font-bold text-xs shrink-0">
              5
            </div>
            <div>
              <h4 className="font-bold text-purple-950 text-sm mb-0.5">
                Повна тиша під час накачування
              </h4>
              <p className="text-purple-900">
                Під час роботи тонометра не можна розмовляти, рухати пальцями або дивитися хвилюючі новини по телевізору.
              </p>
            </div>
          </div>

          {/* Пункт 6: Правило двох замірів */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
            <h4 className="font-bold text-slate-900 text-xs mb-1">
              Порада кардіологів: Правило 2–3 замірів
            </h4>
            <p className="text-slate-600 text-[11px]">
              Зробіть перший замір, зачекайте 1–2 хвилини, зробіть другий замір. Якщо показники сильно відрізняються, зробіть третій і запишіть середнє значення.
            </p>
          </div>
        </div>

        {/* Підвал */}
        <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors"
          >
            Зрозуміло, дякую
          </button>
        </div>
      </div>
    </div>
  );
};
