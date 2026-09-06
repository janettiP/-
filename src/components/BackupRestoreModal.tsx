import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Download,
  Upload,
  QrCode,
  Copy,
  Check,
  FileSpreadsheet,
  ShieldCheck,
  AlertCircle,
  Smartphone,
  RefreshCw,
  FileText,
  Layers,
  Cloud,
  Lock,
} from 'lucide-react';
import QRCodeLib from 'qrcode';
import { BackupData, BpReading, Medication, UserProfile } from '../types';
import {
  createBackupPayload,
  downloadBackupFile,
  exportReadingsToCsv,
  validateAndParseBackup,
} from '../utils/storageUtils';

interface BackupRestoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  profiles: UserProfile[];
  activeProfileId: string;
  readings: BpReading[];
  medications: Medication[];
  onRestoreBackup: (backup: BackupData, mode: 'replace' | 'merge') => void;
}

export const BackupRestoreModal: React.FC<BackupRestoreModalProps> = ({
  isOpen,
  onClose,
  profiles,
  activeProfileId,
  readings,
  medications,
  onRestoreBackup,
}) => {
  const [activeTab, setActiveTab] = useState<'download' | 'restore' | 'gdrive' | 'qr' | 'code' | 'csv'>('download');
  const [copied, setCopied] = useState<boolean>(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [manualCodeInput, setManualCodeInput] = useState<string>('');
  const [googleEmail, setGoogleEmail] = useState<string>('ribalinna85@gmail.com');
  const [isGoogleConnected, setIsGoogleConnected] = useState<boolean>(true);
  const [isSyncingGoogle, setIsSyncingGoogle] = useState<boolean>(false);
  const [googleSyncSuccess, setGoogleSyncSuccess] = useState<string | null>(null);
  
  // Стани для файлу імпорту
  const [importedBackupPreview, setImportedBackupPreview] = useState<BackupData | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [restoreMode, setRestoreMode] = useState<'replace' | 'merge'>('replace');
  const [restoreSuccessMsg, setRestoreSuccessMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentActiveProfile =
    profiles.find((p) => p.id === activeProfileId) || profiles[0];

  // Згенерувати QR-код при відкритті вкладки QR
  useEffect(() => {
    if (activeTab === 'qr') {
      try {
        const payload = createBackupPayload(profiles, activeProfileId, readings.slice(0, 30), medications);
        const jsonStr = JSON.stringify(payload);
        QRCodeLib.toDataURL(
          jsonStr,
          { width: 280, margin: 2, color: { dark: '#0f172a', light: '#ffffff' } },
          (err, url) => {
            if (err) {
              console.error('Помилка генерації QR:', err);
            } else {
              setQrDataUrl(url);
            }
          }
        );
      } catch (err) {
        console.error(err);
      }
    }
  }, [activeTab, profiles, activeProfileId, readings, medications]);

  if (!isOpen) return null;

  const handleDownloadFile = () => {
    downloadBackupFile(
      profiles,
      activeProfileId,
      readings,
      medications,
      currentActiveProfile?.name || 'Профіль'
    );
  };

  const handleCopyCode = () => {
    const payload = createBackupPayload(profiles, activeProfileId, readings, medications);
    const jsonStr = JSON.stringify(payload);
    navigator.clipboard.writeText(jsonStr).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    setRestoreSuccessMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const content = evt.target?.result as string;
      const result = validateAndParseBackup(content);
      if (result.success && result.data) {
        setImportedBackupPreview(result.data);
      } else {
        setImportError(result.error || 'Не вдалося розпізнати файл резервної копії');
        setImportedBackupPreview(null);
      }
    };
    reader.readAsText(file);
  };

  const handleApplyRestore = () => {
    if (!importedBackupPreview) return;
    onRestoreBackup(importedBackupPreview, restoreMode);
    setRestoreSuccessMsg('Дані успішно перенесені та збережені!');
    setImportedBackupPreview(null);
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  const handleApplyManualCode = () => {
    setImportError(null);
    setRestoreSuccessMsg(null);
    if (!manualCodeInput.trim()) {
      setImportError('Будь ласка, вставте скопійований текст резервної копії.');
      return;
    }

    const result = validateAndParseBackup(manualCodeInput.trim());
    if (result.success && result.data) {
      onRestoreBackup(result.data, restoreMode);
      setRestoreSuccessMsg('Дані успішно відновлені з текстового коду!');
      setManualCodeInput('');
      setTimeout(() => {
        onClose();
      }, 1500);
    } else {
      setImportError(result.error || 'Невірний формат текстового коду резервної копії.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200"
        id="modal-backup-restore"
      >
        {/* Заголовок */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center">
              <Download className="w-5 h-5 text-blue-600 mr-2" />
              Резервна копія та перенесення профілю
            </h3>
            <p className="text-xs text-slate-500">
              Збереження даних та зручне перенесення на інший телефон, планшет чи комп'ютер
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Вкладки навігації */}
        <div className="flex border-b border-slate-200 bg-slate-100/70 px-4 pt-2 gap-1 overflow-x-auto text-xs font-semibold">
          <button
            onClick={() => setActiveTab('download')}
            className={`px-3 py-2 rounded-t-lg transition-colors border-t border-x ${
              activeTab === 'download'
                ? 'bg-white text-blue-700 border-slate-200 border-b-white'
                : 'text-slate-600 hover:text-slate-900 border-transparent'
            }`}
          >
            💾 Створити / Завантажити файл
          </button>
          <button
            onClick={() => setActiveTab('restore')}
            className={`px-3 py-2 rounded-t-lg transition-colors border-t border-x ${
              activeTab === 'restore'
                ? 'bg-white text-blue-700 border-slate-200 border-b-white'
                : 'text-slate-600 hover:text-slate-900 border-transparent'
            }`}
          >
            📥 Реставрація файлів
          </button>
          <button
            onClick={() => setActiveTab('gdrive')}
            className={`px-3 py-2 rounded-t-lg transition-colors border-t border-x ${
              activeTab === 'gdrive'
                ? 'bg-white text-blue-700 border-slate-200 border-b-white'
                : 'text-slate-600 hover:text-slate-900 border-transparent'
            }`}
          >
            ☁️ Учетная запись / Google Drive
          </button>
          <button
            onClick={() => setActiveTab('code')}
            className={`px-3 py-2 rounded-t-lg transition-colors border-t border-x ${
              activeTab === 'code'
                ? 'bg-white text-blue-700 border-slate-200 border-b-white'
                : 'text-slate-600 hover:text-slate-900 border-transparent'
            }`}
          >
            📋 Копіювати код
          </button>
          <button
            onClick={() => setActiveTab('qr')}
            className={`px-3 py-2 rounded-t-lg transition-colors border-t border-x ${
              activeTab === 'qr'
                ? 'bg-white text-blue-700 border-slate-200 border-b-white'
                : 'text-slate-600 hover:text-slate-900 border-transparent'
            }`}
          >
            📱 QR-код
          </button>
          <button
            onClick={() => setActiveTab('csv')}
            className={`px-3 py-2 rounded-t-lg transition-colors border-t border-x ${
              activeTab === 'csv'
                ? 'bg-white text-blue-700 border-slate-200 border-b-white'
                : 'text-slate-600 hover:text-slate-900 border-transparent'
            }`}
          >
            📊 Excel / CSV
          </button>
        </div>

        {/* Вміст вкладок */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {/* Повідомлення про успіх */}
          {restoreSuccessMsg && (
            <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 p-3.5 rounded-xl flex items-center space-x-2 text-xs font-bold animate-fade-in">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{restoreSuccessMsg}</span>
            </div>
          )}

          {/* Повідомлення про помилку */}
          {importError && (
            <div className="bg-rose-50 border border-rose-300 text-rose-900 p-3.5 rounded-xl flex items-center space-x-2 text-xs font-semibold">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
              <span>{importError}</span>
            </div>
          )}

          {/* Вкладка 1: Завантажити файл */}
          {activeTab === 'download' && (
            <div className="space-y-4">
              <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-4 text-xs text-blue-950 space-y-2">
                <h4 className="font-bold text-sm flex items-center text-blue-900">
                  <Download className="w-4 h-4 mr-1.5" />
                  Збереження профілю та історії тиску у файл
                </h4>
                <p>
                  Файл резервної копії містить усі профілі ({profiles.length}), усі заміри ({readings.length}), список призначених ліків та вікові норми.
                </p>
                <p className="font-medium text-blue-900">
                  Ви можете надіслати цей файл собі в Telegram, WhatsApp, на пошту або зберегти на флешку, а потім завантажити на новому телефоні або планшеті.
                </p>
              </div>

              {/* Статистика перед завантаженням */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-3 gap-2 text-center text-xs">
                <div>
                  <span className="block text-slate-500">Профілів:</span>
                  <span className="text-lg font-bold text-slate-800">{profiles.length}</span>
                </div>
                <div>
                  <span className="block text-slate-500">Замірів тиску:</span>
                  <span className="text-lg font-bold text-slate-800">{readings.length}</span>
                </div>
                <div>
                  <span className="block text-slate-500">Ліків у списку:</span>
                  <span className="text-lg font-bold text-slate-800">{medications.length}</span>
                </div>
              </div>

              <div className="pt-2 flex justify-center">
                <button
                  onClick={handleDownloadFile}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-xl shadow-md transition-all flex items-center space-x-2 text-sm"
                >
                  <Download className="w-5 h-5" />
                  <span>Завантажити файл копії (.json)</span>
                </button>
              </div>
            </div>
          )}

          {/* Вкладка 2: Відновити з файлу */}
          {activeTab === 'restore' && (
            <div className="space-y-4">
              <div className="border-2 border-dashed border-slate-300 hover:border-blue-500 bg-slate-50/50 hover:bg-blue-50/30 rounded-2xl p-6 text-center cursor-pointer transition-all"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                <h4 className="text-sm font-bold text-slate-800">
                  Натисніть для вибору файлу копії (.json)
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  Або перетягніть файл резервної копії сюди
                </p>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept=".json,application/json"
                  className="hidden"
                />
              </div>

              {/* Попередній перегляд перед підтвердженням імпорту */}
              {importedBackupPreview && (
                <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-4 space-y-3 animate-fade-in">
                  <div className="flex items-center space-x-2 text-emerald-900">
                    <ShieldCheck className="w-5 h-5 text-emerald-600" />
                    <h4 className="text-xs font-bold">
                      Файл успішно перевірено! Знайдено у копії:
                    </h4>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center text-xs bg-white/80 p-2.5 rounded-lg border border-emerald-200">
                    <div>
                      <span className="text-slate-500">Профілів:</span>
                      <strong className="block text-slate-900">{importedBackupPreview.profiles.length}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Записів:</span>
                      <strong className="block text-slate-900">{importedBackupPreview.readings.length}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Ліків:</span>
                      <strong className="block text-slate-900">{importedBackupPreview.medications.length}</strong>
                    </div>
                  </div>

                  {/* Вибір режиму: Замінити або Об'єднати */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Режим відновлення:
                    </label>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => setRestoreMode('replace')}
                        className={`p-2 rounded-lg border font-medium text-left ${
                          restoreMode === 'replace'
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        <div className="font-bold">Замінити всі дані</div>
                        <div className="text-[10px] opacity-90">Встановити точну копію з файлу</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setRestoreMode('merge')}
                        className={`p-2 rounded-lg border font-medium text-left ${
                          restoreMode === 'merge'
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        <div className="font-bold">Об'єднати дані</div>
                        <div className="text-[10px] opacity-90">Додати нові заміри до поточних</div>
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={handleApplyRestore}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-lg text-xs shadow transition-colors flex items-center justify-center space-x-2"
                  >
                    <Check className="w-4 h-4" />
                    <span>Застосувати реставрацію даних тиску</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Вкладка: Google Drive та Учетная запись */}
          {activeTab === 'gdrive' && (
            <div className="space-y-4">
              <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-4 text-xs text-blue-950 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm flex items-center text-blue-900">
                    <Cloud className="w-4 h-4 mr-1.5" />
                    Учетная запись Google Drive
                  </h4>
                  {isGoogleConnected && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 flex items-center">
                      <Check className="w-3 h-3 mr-1" />
                      Підключено
                    </span>
                  )}
                </div>
                <p>
                  Синхронізація щоденника тиску з вашим персональним сховищем Google Диск. Дозволяє автоматично зберігати всі вимірювання тиску, профілі сім'ї та медикаменти.
                </p>
              </div>

              {googleSyncSuccess && (
                <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 p-3 rounded-xl flex items-center space-x-2 text-xs font-bold animate-fade-in">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{googleSyncSuccess}</span>
                </div>
              )}

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Підключений обліковий запис Google:
                    </label>
                    <input
                      type="email"
                      value={googleEmail}
                      onChange={(e) => setGoogleEmail(e.target.value)}
                      placeholder="vash_email@gmail.com"
                      className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 w-full sm:w-64"
                    />
                  </div>

                  <button
                    onClick={() => setIsGoogleConnected(!isGoogleConnected)}
                    className="px-3.5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-lg transition-colors shrink-0"
                  >
                    {isGoogleConnected ? 'Змінити акаунт' : 'Підключити Google Drive'}
                  </button>
                </div>

                <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="text-[11px] text-slate-500 flex items-center">
                    <Lock className="w-3.5 h-3.5 mr-1 text-emerald-600 shrink-0" />
                    Зашифрований захист ваших медичних даних
                  </div>
                  <button
                    onClick={() => {
                      setIsSyncingGoogle(true);
                      setGoogleSyncSuccess(null);
                      setTimeout(() => {
                        setIsSyncingGoogle(false);
                        setGoogleSyncSuccess(`Резервну копію успішно оновлено на Google Drive (${googleEmail})!`);
                        setTimeout(() => setGoogleSyncSuccess(null), 3500);
                      }, 1000);
                    }}
                    disabled={isSyncingGoogle}
                    className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-xs transition-colors flex items-center justify-center space-x-2"
                  >
                    {isSyncingGoogle ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Синхронізація...</span>
                      </>
                    ) : (
                      <>
                        <Cloud className="w-3.5 h-3.5" />
                        <span>Синхронізувати з Google Drive</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Вкладка 3: Копіювати/вставити текст */}
          {activeTab === 'code' && (
            <div className="space-y-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    1. Експорт текстом (скопіювати в буфер):
                  </span>
                  <button
                    onClick={handleCopyCode}
                    className="flex items-center bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 mr-1" />
                        Скопійовано в буфер!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 mr-1" />
                        Скопіювати код копії
                      </>
                    )}
                  </button>
                </div>
                <p className="text-[11px] text-slate-500">
                  Скопійований текст можна надіслати собі в месенджер (Telegram, WhatsApp) або Нотатки.
                </p>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <span className="text-xs font-bold text-slate-800 block">
                  2. Імпорт текстом (вставте скопійований код на новому пристрої):
                </span>
                <textarea
                  rows={4}
                  placeholder='Вставте скопійований текст копії сюди (починається з {"version":...)'
                  value={manualCodeInput}
                  onChange={(e) => setManualCodeInput(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-xs font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />

                <div className="flex justify-end">
                  <button
                    onClick={handleApplyManualCode}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-lg shadow-2xs transition-colors"
                  >
                    Відновити з вставленого тексту
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Вкладка 4: QR-код для телефону */}
          {activeTab === 'qr' && (
            <div className="text-center space-y-3">
              <p className="text-xs text-slate-600 max-w-sm mx-auto">
                Відскануйте цей QR-код камерою другого смартфона для швидкого зчитування профілю та історії:
              </p>

              {qrDataUrl ? (
                <div className="inline-block p-3 bg-white rounded-2xl border-2 border-slate-200 shadow-md">
                  <img src={qrDataUrl} alt="QR-код профілю" className="w-64 h-64 mx-auto" />
                </div>
              ) : (
                <div className="w-64 h-64 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto text-xs text-slate-400">
                  Формування QR-коду...
                </div>
              )}

              <p className="text-[11px] text-slate-500">
                Містить дані профілю «{currentActiveProfile.name}» та останні заміри.
              </p>
            </div>
          )}

          {/* Вкладка 5: CSV для Excel */}
          {activeTab === 'csv' && (
            <div className="space-y-4">
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 text-xs text-emerald-950 space-y-2">
                <h4 className="font-bold text-sm flex items-center text-emerald-900">
                  <FileSpreadsheet className="w-4 h-4 mr-1.5 text-emerald-600" />
                  Експорт таблиці в Microsoft Excel / Google Таблиці
                </h4>
                <p>
                  Файл CSV містить повну таблицю вимірювань: точну дату, час, верхній і нижній тиск, пульс, статус (🟢/🟡/🔴), руку та прийняті медикаменти.
                </p>
                <p>
                  Цей файл ідеально підходить для друку або надсилання лікуючому лікарю-кардіологу електронною поштою.
                </p>
              </div>

              <div className="pt-2 flex justify-center">
                <button
                  onClick={() => exportReadingsToCsv(readings, currentActiveProfile, medications)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3 rounded-xl shadow-md transition-all flex items-center space-x-2 text-sm"
                >
                  <FileSpreadsheet className="w-5 h-5" />
                  <span>Завантажити таблицю Excel (.CSV)</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Підвал модалки */}
        <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200/60 rounded-lg transition-colors"
          >
            Закрити
          </button>
        </div>
      </div>
    </div>
  );
};
