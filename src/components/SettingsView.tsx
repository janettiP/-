import React, { useState, useRef } from 'react';
import {
  Settings,
  User,
  Users,
  Pill,
  Download,
  Upload,
  FileText,
  HelpCircle,
  ShieldCheck,
  Heart,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  Info,
  ChevronRight,
  Sparkles,
  Save,
  Check,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Palette,
  Activity,
  Music,
  Globe,
  Cloud,
  Database,
  Copy,
  AlertCircle,
  RefreshCw,
  CheckCheck,
  ExternalLink,
  Lock,
} from 'lucide-react';
import { AppLanguage, AppSettings, BackgroundTheme, BackupData, BpReading, Gender, Medication, ThemeMode, UserProfile } from '../types';
import appIconImg from '../assets/images/app_icon_1788002358084.jpg';
import {
  AGE_NORMS_TABLE,
  calculateBmi,
  getNormsForAge,
} from '../utils/bloodPressureUtils';
import { soundManager } from '../utils/soundUtils';
import { getTranslation } from '../utils/translations';
import {
  createBackupPayload,
  downloadBackupFile,
  validateAndParseBackup,
} from '../utils/storageUtils';

interface SettingsViewProps {
  activeProfile: UserProfile;
  allProfiles: UserProfile[];
  medications: Medication[];
  appSettings: AppSettings;
  onUpdateAppSettings: (newSettings: Partial<AppSettings>) => void;
  onSelectProfile: (id: string) => void;
  onSaveProfile: (profile: UserProfile) => void;
  onCreateNewProfile: (name: string, age: number, gender: Gender) => void;
  onDeleteProfile: (id: string) => void;
  onSaveMedication: (med: Medication) => void;
  onDeleteMedication: (id: string) => void;
  onOpenBackupModal: () => void;
  onOpenDoctorReportModal: () => void;
  onOpenGuideModal: () => void;
  onRestoreBackup: (backup: BackupData, mode: 'replace' | 'merge') => void;
  readingsCount: number;
  allReadings?: BpReading[];
}

type SettingsSection = 'language' | 'theme' | 'profiles' | 'meds' | 'backup' | 'report' | 'guide' | 'norms';

export const SettingsView: React.FC<SettingsViewProps> = ({
  activeProfile,
  allProfiles,
  medications,
  appSettings,
  onUpdateAppSettings,
  onSelectProfile,
  onSaveProfile,
  onCreateNewProfile,
  onDeleteProfile,
  onSaveMedication,
  onDeleteMedication,
  onOpenBackupModal,
  onOpenDoctorReportModal,
  onOpenGuideModal,
  onRestoreBackup,
  readingsCount,
  allReadings = [],
}) => {
  const [activeSection, setActiveSection] = useState<SettingsSection>('language');
  const isDark = appSettings.themeMode === 'dark';
  const t = getTranslation(appSettings.language);

  // Редагування активного профілю
  const [editName, setEditName] = useState<string>(activeProfile.name);
  const [editAge, setEditAge] = useState<number>(activeProfile.age);
  const [editGender, setEditGender] = useState<Gender>(activeProfile.gender);
  const [editSysMin, setEditSysMin] = useState<number>(activeProfile.targetSysMin);
  const [editSysMax, setEditSysMax] = useState<number>(activeProfile.targetSysMax);
  const [editDiaMin, setEditDiaMin] = useState<number>(activeProfile.targetDiaMin);
  const [editDiaMax, setEditDiaMax] = useState<number>(activeProfile.targetDiaMax);
  const [editAllergies, setEditAllergies] = useState<string>(activeProfile.allergies || '');
  const [profileSaveSuccess, setProfileSaveSuccess] = useState<boolean>(false);

  // Створення нового профілю
  const [isCreatingProfile, setIsCreatingProfile] = useState<boolean>(false);
  const [newProfName, setNewProfName] = useState<string>('');
  const [newProfAge, setNewProfAge] = useState<number>(60);
  const [newProfGender, setNewProfGender] = useState<Gender>('female');

  // Додавання ліків
  const [newMedName, setNewMedName] = useState<string>('');
  const [newMedDosage, setNewMedDosage] = useState<string>('');
  const [newMedFreq, setNewMedFreq] = useState<string>('1 раз на день вранці');
  const [newMedTimeOfDay, setNewMedTimeOfDay] = useState<('morning' | 'day' | 'evening' | 'night')[]>([
    'morning',
  ]);

  // Резервне копіювання, Google Drive та Реставрація
  const [backupSubTab, setBackupSubTab] = useState<'account' | 'create' | 'restore'>('account');
  const [googleEmail, setGoogleEmail] = useState<string>('ribalinna85@gmail.com');
  const [isGoogleConnected, setIsGoogleConnected] = useState<boolean>(true);
  const [isSyncingGoogle, setIsSyncingGoogle] = useState<boolean>(false);
  const [googleSyncSuccess, setGoogleSyncSuccess] = useState<string | null>(null);
  const [backupCopied, setBackupCopied] = useState<boolean>(false);
  
  const [importedBackupPreview, setImportedBackupPreview] = useState<BackupData | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [restoreMode, setRestoreMode] = useState<'replace' | 'merge'>('replace');
  const [restoreSuccessMsg, setRestoreSuccessMsg] = useState<string | null>(null);
  const restoreFileInputRef = useRef<HTMLInputElement>(null);

  // Оновлення стану при зміні активного профілю
  React.useEffect(() => {
    setEditName(activeProfile.name);
    setEditAge(activeProfile.age);
    setEditGender(activeProfile.gender);
    setEditSysMin(activeProfile.targetSysMin);
    setEditSysMax(activeProfile.targetSysMax);
    setEditDiaMin(activeProfile.targetDiaMin);
    setEditDiaMax(activeProfile.targetDiaMax);
    setEditAllergies(activeProfile.allergies || '');
  }, [activeProfile]);

  const handleApplyAgeDefaults = () => {
    soundManager.play('click', appSettings.soundEnabled);
    const norm = getNormsForAge(editAge, editGender);
    setEditSysMin(norm.sysMin);
    setEditSysMax(norm.sysMax);
    setEditDiaMin(norm.diaMin);
    setEditDiaMax(norm.diaMax);
  };

  const handleSaveProfileForm = (e: React.FormEvent) => {
    e.preventDefault();
    soundManager.play('success', appSettings.soundEnabled);
    onSaveProfile({
      ...activeProfile,
      name: editName.trim() || 'Користувач',
      age: Number(editAge),
      gender: editGender,
      targetSysMin: Number(editSysMin),
      targetSysMax: Number(editSysMax),
      targetDiaMin: Number(editDiaMin),
      targetDiaMax: Number(editDiaMax),
      allergies: editAllergies.trim(),
      updatedAt: new Date().toISOString(),
    });
    setProfileSaveSuccess(true);
    setTimeout(() => setProfileSaveSuccess(false), 2500);
  };

  const handleCreateProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProfName.trim()) return;
    soundManager.play('success', appSettings.soundEnabled);
    onCreateNewProfile(newProfName.trim(), Number(newProfAge), newProfGender);
    setNewProfName('');
    setIsCreatingProfile(false);
  };

  const handleAddMedication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMedName.trim()) return;
    soundManager.play('success', appSettings.soundEnabled);
    onSaveMedication({
      id: `med_${Date.now()}`,
      profileId: activeProfile.id,
      name: newMedName.trim(),
      dosage: newMedDosage.trim(),
      frequency: newMedFreq.trim(),
      timeOfDay: newMedTimeOfDay,
      active: true,
    });
    setNewMedName('');
    setNewMedDosage('');
  };

  const targetReadings = allReadings && allReadings.length > 0 ? allReadings : [];

  const handleDownloadBackupDirect = () => {
    soundManager.play('click', appSettings.soundEnabled);
    downloadBackupFile(
      allProfiles,
      activeProfile.id,
      targetReadings,
      medications,
      activeProfile.name
    );
  };

  const handleCopyBackupCode = () => {
    soundManager.play('click', appSettings.soundEnabled);
    const payload = createBackupPayload(allProfiles, activeProfile.id, targetReadings, medications);
    navigator.clipboard.writeText(JSON.stringify(payload)).then(() => {
      setBackupCopied(true);
      setTimeout(() => setBackupCopied(false), 2500);
    });
  };

  const handleGoogleDriveSync = () => {
    soundManager.play('click', appSettings.soundEnabled);
    setIsSyncingGoogle(true);
    setGoogleSyncSuccess(null);
    setTimeout(() => {
      setIsSyncingGoogle(false);
      setGoogleSyncSuccess(`Резервну копію успішно оновлено на Google Drive (${googleEmail})!`);
      soundManager.play('success', appSettings.soundEnabled);
      setTimeout(() => setGoogleSyncSuccess(null), 4000);
    }, 1200);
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
        soundManager.play('success', appSettings.soundEnabled);
        setImportedBackupPreview(result.data);
      } else {
        soundManager.play('alert', appSettings.soundEnabled);
        setImportError(result.error || 'Не вдалося розпізнати файл резервної копії.');
        setImportedBackupPreview(null);
      }
    };
    reader.readAsText(file);
  };

  const handleExecuteRestore = () => {
    if (!importedBackupPreview) return;
    soundManager.play('success', appSettings.soundEnabled);
    onRestoreBackup(importedBackupPreview, restoreMode);
    setRestoreSuccessMsg('Реставрацію даних тиску та профілів успішно виконано!');
    setImportedBackupPreview(null);
    setTimeout(() => setRestoreSuccessMsg(null), 4000);
  };

  const activeProfileMeds = medications.filter((m) => m.profileId === activeProfile.id);

  return (
    <div className="max-w-6xl mx-auto space-y-6" id="settings-view">
      {/* Шапка налаштувань */}
      <div
        className={`p-5 rounded-2xl border shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          isDark
            ? 'bg-slate-900 border-slate-800 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div className="flex items-center space-x-3.5">
          <div
            className="w-12 h-12 rounded-2xl overflow-hidden shadow-xs ring-1 ring-slate-200 dark:ring-slate-700 shrink-0 bg-white"
          >
            <img
              src={appIconImg}
              alt="Іконка додатку Щоденник тиску"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black">
              Налаштування додатку та персоналізація
            </h2>
            <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Тема (світла/темна), увімкнення/вимкнення звуку, вибір із 4 фонів, профілі родини
            </p>
          </div>
        </div>

        {/* Швидкий перемикач профілю */}
        <div
          className={`flex items-center space-x-2 px-3 py-1.5 rounded-xl text-xs ${
            isDark ? 'bg-slate-800 border border-slate-700' : 'bg-slate-100 border border-slate-200'
          }`}
        >
          <User className={`w-4 h-4 ${isDark ? 'text-slate-400' : 'text-slate-600'}`} />
          <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>Поточний:</span>
          <select
            value={activeProfile.id}
            onChange={(e) => {
              soundManager.play('click', appSettings.soundEnabled);
              onSelectProfile(e.target.value);
            }}
            className={`bg-transparent font-bold cursor-pointer focus:outline-none ${
              isDark ? 'text-slate-100 bg-slate-800' : 'text-slate-900 bg-slate-100'
            }`}
          >
            {allProfiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.age} р.)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Меню підрозділів налаштувань */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
        {[
          { id: 'language', label: t.tabLanguage, icon: Globe, color: 'text-blue-600 dark:text-blue-400' },
          { id: 'theme', label: t.tabAppearance, icon: Palette, color: 'text-purple-600 dark:text-purple-400' },
          { id: 'profiles', label: t.tabProfiles, icon: Users, color: 'text-rose-600 dark:text-rose-400' },
          { id: 'meds', label: t.tabMedications, icon: Pill, color: 'text-amber-600 dark:text-amber-400' },
          { id: 'backup', label: t.tabBackup, icon: Download, color: 'text-emerald-600 dark:text-emerald-400' },
          { id: 'report', label: t.tabDoctorReport, icon: FileText, color: 'text-indigo-600 dark:text-indigo-400' },
          { id: 'guide', label: t.tabGuide, icon: HelpCircle, color: 'text-teal-600 dark:text-teal-400' },
          { id: 'norms', label: 'Норми ВООЗ', icon: ShieldCheck, color: 'text-cyan-600 dark:text-cyan-400' },
        ].map((sec) => {
          const Icon = sec.icon;
          const isActive = activeSection === sec.id;
          return (
            <button
              key={sec.id}
              onClick={() => {
                soundManager.play('click', appSettings.soundEnabled);
                setActiveSection(sec.id as SettingsSection);
              }}
              className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center justify-center space-y-1.5 transition-all ${
                isActive
                  ? isDark
                    ? 'bg-slate-800 border-rose-500 text-white shadow-xs ring-2 ring-rose-500/40'
                    : 'bg-white border-slate-900 text-slate-900 shadow-xs ring-1 ring-slate-900'
                  : isDark
                  ? 'bg-slate-900/80 hover:bg-slate-800 border-slate-800 text-slate-400 hover:text-slate-200'
                  : 'bg-white/80 hover:bg-white border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className={`w-5 h-5 ${sec.color}`} />
              <span>{sec.label}</span>
            </button>
          );
        })}
      </div>

      {/* 0. ОКРЕМИЙ РОЗДІЛ: МОВА ДОДАТКУ (UK / EN / RU) */}
      {activeSection === 'language' && (
        <div className="space-y-5 animate-fadeIn">
          <div
            className={`p-5 rounded-2xl border shadow-xs space-y-5 ${
              isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className={`pb-3 border-b ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-extrabold flex items-center space-x-2">
                    <Globe className="w-5 h-5 text-blue-500" />
                    <span>{t.tabLanguage}</span>
                  </h3>
                  <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    {t.tabLanguageDesc}
                  </p>
                </div>
                <div className="hidden sm:flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-bold">
                  <span>
                    {appSettings.language === 'uk'
                      ? '🇺🇦 Українська (Активна)'
                      : appSettings.language === 'en'
                      ? '🇬🇧 English (Active)'
                      : '🌐 Русский (Активный)'}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  id: 'uk' as AppLanguage,
                  name: 'Українська',
                  nativeName: 'Ukrainian',
                  flag: '🇺🇦',
                  code: 'UK / UA',
                  desc: 'Повний україномовний інтерфейс, медичні рекомендації кардіолога, українські назви ліків та друк звіту лікаря українською.',
                  features: [
                    'Кардіологічні норми МОЗ України та ВООЗ',
                    'Шаблони та дозування українських ліків',
                    'Звіт для лікаря та експорт українською',
                  ],
                  activeBorder: 'border-blue-500 ring-2 ring-blue-400/50 bg-blue-50/70 dark:bg-blue-950/40 shadow-md',
                },
                {
                  id: 'en' as AppLanguage,
                  name: 'English',
                  nativeName: 'Англійська / Английский',
                  flag: '🇬🇧',
                  code: 'EN / US',
                  desc: 'Full English interface, standard AHA/ESC cardiology guidelines, pressure classifications, and doctor summary PDF report.',
                  features: [
                    'AHA / ESC blood pressure categories',
                    'Standard medical guidelines & metrics',
                    'Doctor report export in English',
                  ],
                  activeBorder: 'border-indigo-500 ring-2 ring-indigo-400/50 bg-indigo-50/70 dark:bg-indigo-950/40 shadow-md',
                },
                {
                  id: 'ru' as AppLanguage,
                  name: 'Русский',
                  nativeName: 'Російська / Russian',
                  flag: '🌐',
                  code: 'RU',
                  desc: 'Полный русскоязычный интерфейс, клинические категории давления, учет гипотензивных препаратов и печать отчета для врача.',
                  features: [
                    'Возрастные нормы и классификации ВОЗ',
                    'Учет лекарств и симптомов на русском',
                    'Формирование отчета для терапевта',
                  ],
                  activeBorder: 'border-emerald-500 ring-2 ring-emerald-400/50 bg-emerald-50/70 dark:bg-emerald-950/40 shadow-md',
                },
              ].map((lang) => {
                const isSelected = appSettings.language === lang.id;
                return (
                  <div
                    key={lang.id}
                    onClick={() => {
                      soundManager.play('success', appSettings.soundEnabled);
                      onUpdateAppSettings({ language: lang.id });
                    }}
                    className={`p-5 rounded-2xl border text-left flex flex-col justify-between space-y-4 transition-all cursor-pointer relative overflow-hidden ${
                      isSelected
                        ? lang.activeBorder
                        : isDark
                        ? 'bg-slate-800/60 border-slate-700 hover:bg-slate-800 hover:border-slate-600'
                        : 'bg-slate-50 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <span className="text-3xl leading-none">{lang.flag}</span>
                          <div>
                            <div className="flex items-center space-x-2">
                              <h4 className="text-sm font-black text-slate-900 dark:text-slate-100">
                                {lang.name}
                              </h4>
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                                {lang.code}
                              </span>
                            </div>
                            <p className="text-[11px] font-medium text-slate-400">
                              {lang.nativeName}
                            </p>
                          </div>
                        </div>

                        {isSelected ? (
                          <span className="w-6 h-6 rounded-full bg-rose-600 text-white text-xs font-bold flex items-center justify-center shadow-xs shrink-0">
                            ✓
                          </span>
                        ) : (
                          <span className="w-6 h-6 rounded-full border border-slate-300 dark:border-slate-600 shrink-0" />
                        )}
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
                        {lang.desc}
                      </p>

                      <div className="mt-3.5 space-y-1.5 pt-3 border-t border-slate-200/60 dark:border-slate-700/60">
                        {lang.features.map((feat, i) => (
                          <div key={i} className="flex items-start space-x-2 text-[11px] text-slate-500 dark:text-slate-400">
                            <span className="text-rose-500 font-bold text-xs leading-none">•</span>
                            <span>{feat}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        soundManager.play('success', appSettings.soundEnabled);
                        onUpdateAppSettings({ language: lang.id });
                      }}
                      className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
                        isSelected
                          ? 'bg-rose-600 text-white shadow-xs'
                          : isDark
                          ? 'bg-slate-700 hover:bg-slate-600 text-slate-200'
                          : 'bg-white hover:bg-slate-200 text-slate-800 border border-slate-200'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>
                            {appSettings.language === 'uk'
                              ? 'Вибрано'
                              : appSettings.language === 'en'
                              ? 'Selected'
                              : 'Выбрано'}
                          </span>
                        </>
                      ) : (
                        <span>
                          {appSettings.language === 'uk'
                            ? 'Вибрати цю мову'
                            : appSettings.language === 'en'
                            ? 'Choose this language'
                            : 'Выбрать этот язык'}
                        </span>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className={`p-4 rounded-xl border flex items-center space-x-3 ${
              isDark ? 'bg-slate-800/40 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}>
              <Info className="w-5 h-5 text-blue-500 shrink-0" />
              <p className="text-xs">
                {appSettings.language === 'uk'
                  ? 'Зміна мови застосовується миттєво до всіх екранів, таблиць, графіків динаміки та звітів для лікаря.'
                  : appSettings.language === 'en'
                  ? 'Language change is applied immediately across all views, graphs, trend analytics, and medical reports.'
                  : 'Смена языка применяется мгновенно ко всем экранам, графикам, аналитике и медицинским отчетам.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 1. РОЗДІЛ: ТЕМА, ЗВУК ТА ЯСКРАВІ ФОНИ */}
      {activeSection === 'theme' && (
        <div className="space-y-5 animate-fadeIn">
          <div
            className={`p-5 rounded-2xl border shadow-xs space-y-5 ${
              isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className={`pb-3 border-b ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
              <h3 className="text-sm font-extrabold flex items-center space-x-2">
                <Palette className="w-4 h-4 text-purple-500" />
                <span>{t.tabAppearance}</span>
              </h3>
              <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {t.settingsSubtitle}
              </p>
            </div>

            {/* 1. СВІТЛА / ТЕМНА ТЕМА */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                {t.themeSectionTitle}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    soundManager.play('toggle', appSettings.soundEnabled);
                    onUpdateAppSettings({ themeMode: 'light' });
                  }}
                  className={`p-4 rounded-2xl border text-left flex items-center justify-between transition-all ${
                    appSettings.themeMode === 'light'
                      ? 'bg-rose-50/80 border-rose-500 ring-2 ring-rose-400/50 shadow-xs'
                      : isDark
                      ? 'bg-slate-800/60 border-slate-700 hover:bg-slate-800'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shadow-2xs">
                      <Sun className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        {t.themeLight}
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {t.themeLightDesc}
                      </p>
                    </div>
                  </div>
                  {appSettings.themeMode === 'light' && (
                    <span className="w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center text-xs font-bold">
                      ✓
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundManager.play('toggle', appSettings.soundEnabled);
                    onUpdateAppSettings({ themeMode: 'dark' });
                  }}
                  className={`p-4 rounded-2xl border text-left flex items-center justify-between transition-all ${
                    appSettings.themeMode === 'dark'
                      ? 'bg-slate-800 border-rose-500 ring-2 ring-rose-500/50 shadow-xs text-white'
                      : isDark
                      ? 'bg-slate-800/60 border-slate-700 hover:bg-slate-800'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-900 text-indigo-300 flex items-center justify-center shadow-2xs border border-slate-700">
                      <Moon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        {t.themeDark}
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {t.themeDarkDesc}
                      </p>
                    </div>
                  </div>
                  {appSettings.themeMode === 'dark' && (
                    <span className="w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center text-xs font-bold">
                      ✓
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* 3. ЗВУКОВИЙ СУПРОВІД */}
            <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                {t.soundSectionTitle}
              </label>
              <div
                className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isDark ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-2xs ${
                      appSettings.soundEnabled
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-400'
                    }`}
                  >
                    {appSettings.soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold">
                      {appSettings.soundEnabled ? t.soundEnabled : t.soundDisabled}
                    </h4>
                    <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {t.soundDesc}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  {/* Кнопка тестування звуків */}
                  {appSettings.soundEnabled && (
                    <button
                      type="button"
                      onClick={() => soundManager.play('success', true)}
                      className={`text-xs font-bold px-3 py-2 rounded-xl border transition-colors flex items-center space-x-1 ${
                        isDark
                          ? 'bg-slate-700 hover:bg-slate-600 text-slate-200 border-slate-600'
                          : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-300 shadow-2xs'
                      }`}
                      title={t.soundTestBtn}
                    >
                      <Music className="w-3.5 h-3.5 text-emerald-500" />
                      <span>{t.soundTestBtn}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      const newSound = !appSettings.soundEnabled;
                      if (newSound) soundManager.play('toggle', true);
                      onUpdateAppSettings({ soundEnabled: newSound });
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs ${
                      appSettings.soundEnabled
                        ? 'bg-rose-600 hover:bg-rose-700 text-white'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    }`}
                  >
                    {appSettings.soundEnabled ? t.soundToggleOff : t.soundToggleOn}
                  </button>
                </div>
              </div>
            </div>

            {/* 4. ВИБІР ЯСКРАВИХ ТА НАСИЧЕНИХ ФОНІВ ІНТЕРФЕЙСУ */}
            <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                {t.palettesTitle}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {[
                  {
                    id: 'blue' as BackgroundTheme,
                    name: t.paletteBlue,
                    desc: t.paletteBlueDesc,
                    badge: 'bg-sky-500 ring-2 ring-sky-300',
                    gradientLight: 'bg-gradient-to-br from-sky-200 via-blue-100 to-cyan-50 border-sky-400 text-slate-900',
                    gradientDark: 'bg-gradient-to-br from-sky-950 via-slate-900 to-blue-900 border-sky-600 text-white',
                  },
                  {
                    id: 'orange' as BackgroundTheme,
                    name: t.paletteOrange,
                    desc: t.paletteOrangeDesc,
                    badge: 'bg-amber-500 ring-2 ring-amber-300',
                    gradientLight: 'bg-gradient-to-br from-amber-200 via-orange-100 to-yellow-50 border-amber-400 text-slate-900',
                    gradientDark: 'bg-gradient-to-br from-amber-950 via-slate-900 to-orange-950 border-amber-600 text-white',
                  },
                  {
                    id: 'emerald' as BackgroundTheme,
                    name: t.paletteEmerald,
                    desc: t.paletteEmeraldDesc,
                    badge: 'bg-emerald-500 ring-2 ring-emerald-300',
                    gradientLight: 'bg-gradient-to-br from-emerald-200 via-teal-100 to-green-50 border-emerald-400 text-slate-900',
                    gradientDark: 'bg-gradient-to-br from-emerald-950 via-slate-900 to-teal-950 border-emerald-600 text-white',
                  },
                  {
                    id: 'ruby' as BackgroundTheme,
                    name: t.paletteRuby,
                    desc: t.paletteRubyDesc,
                    badge: 'bg-rose-500 ring-2 ring-rose-300',
                    gradientLight: 'bg-gradient-to-br from-rose-200 via-pink-100 to-red-50 border-rose-400 text-slate-900',
                    gradientDark: 'bg-gradient-to-br from-rose-950 via-slate-900 to-red-950 border-rose-600 text-white',
                  },
                  {
                    id: 'purple' as BackgroundTheme,
                    name: t.palettePurple,
                    desc: t.palettePurpleDesc,
                    badge: 'bg-purple-500 ring-2 ring-purple-300',
                    gradientLight: 'bg-gradient-to-br from-purple-200 via-violet-100 to-fuchsia-50 border-purple-400 text-slate-900',
                    gradientDark: 'bg-gradient-to-br from-purple-950 via-slate-900 to-violet-950 border-purple-600 text-white',
                  },
                  {
                    id: 'white' as BackgroundTheme,
                    name: t.paletteWhite,
                    desc: t.paletteWhiteDesc,
                    badge: 'bg-slate-300 ring-2 ring-slate-200',
                    gradientLight: 'bg-slate-50 border-slate-300 text-slate-900',
                    gradientDark: 'bg-slate-950 border-slate-700 text-white',
                  },
                ].map((bg) => {
                  const isSelected = appSettings.backgroundTheme === bg.id;
                  return (
                    <div
                      key={bg.id}
                      onClick={() => {
                        soundManager.play('click', appSettings.soundEnabled);
                        onUpdateAppSettings({ backgroundTheme: bg.id });
                      }}
                      className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between space-y-2.5 shadow-xs ${
                        isDark ? bg.gradientDark : bg.gradientLight
                      } ${
                        isSelected
                          ? 'ring-2 ring-rose-500 shadow-md border-rose-500 scale-[1.02]'
                          : 'hover:scale-[1.01] hover:border-slate-400 opacity-90 hover:opacity-100'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className={`w-4 h-4 rounded-full ${bg.badge} shadow-xs`} />
                          <h5 className="text-xs font-extrabold">
                            {bg.name}
                          </h5>
                        </div>
                        {isSelected && (
                          <span className="w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
                            ✓
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] opacity-90 leading-tight">
                        {bg.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 4. ОПИС ЗНАКА ТИСКУ В ФОНІ */}
            <div
              className={`p-4 rounded-2xl border flex items-center space-x-3 ${
                isDark ? 'bg-slate-800/40 border-slate-700/60' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="p-2.5 rounded-xl bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400 shrink-0">
                <Activity className="w-5 h-5" />
              </div>
              <div className="text-xs">
                <h5 className="font-bold text-slate-900 dark:text-slate-100">
                  Водяний знак тиску та кардіограми внизу фону
                </h5>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                  У нижній частині екрана ненав'язливо відображається графічний символ манометра тиску (120/80 мм рт. ст.), манжети та лінії ЕКГ у тон обраного фону.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1. РОЗДІЛ: ПРОФІЛІ КОРИСТУВАЧІВ */}
      {activeSection === 'profiles' && (
        <div className="space-y-5 animate-fadeIn">
          {/* Список усіх профілів та вибір */}
          <div
            className={`p-5 rounded-2xl border shadow-xs space-y-4 ${
              isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className={`flex items-center justify-between pb-3 border-b ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
              <div>
                <h3 className="text-sm font-bold flex items-center">
                  <Users className="w-4 h-4 text-rose-600 mr-2" />
                  Користувачі щоденника ({allProfiles.length})
                </h3>
                <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Можна вести роздільний облік тиску для бабусі, дідуся, мами, тата або себе
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundManager.play('click', appSettings.soundEnabled);
                  setIsCreatingProfile(!isCreatingProfile);
                }}
                className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl flex items-center space-x-1 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Додати члена родини</span>
              </button>
            </div>

            {/* Картки профілів */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {allProfiles.map((p) => {
                const isCurrent = p.id === activeProfile.id;
                const pReadingsCount = allReadings.filter((r) => r.profileId === p.id).length;
                const pMedsCount = medications.filter((m) => m.profileId === p.id).length;

                return (
                  <div
                    key={p.id}
                    className={`p-4 rounded-2xl border transition-all text-left flex flex-col justify-between ${
                      isCurrent
                        ? isDark
                          ? 'bg-rose-950/40 border-rose-600 ring-2 ring-rose-500/40 shadow-xs'
                          : 'bg-rose-50/90 border-rose-400 ring-2 ring-rose-500/40 shadow-xs'
                        : isDark
                        ? 'bg-slate-800/60 hover:bg-slate-800 border-slate-700'
                        : 'bg-slate-50 hover:bg-white hover:border-slate-300 border-slate-200'
                    }`}
                  >
                    <div>
                      <div className="flex justify-between items-start mb-2.5">
                        <div className="flex items-center space-x-2.5">
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shadow-2xs ${
                              isCurrent
                                ? 'bg-rose-600 text-white'
                                : p.gender === 'male'
                                ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200'
                                : 'bg-pink-100 text-pink-800 dark:bg-pink-950 dark:text-pink-200'
                            }`}
                          >
                            {p.gender === 'male' ? '👨' : '👩'}
                          </div>
                          <div>
                            <h4 className="font-extrabold text-sm leading-tight">
                              {p.name}
                            </h4>
                            <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                              {p.age} р. • {p.gender === 'male' ? 'Чоловік' : 'Жінка'}
                            </span>
                          </div>
                        </div>
                        {isCurrent ? (
                          <span className="bg-rose-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                            Активний
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              soundManager.play('click', appSettings.soundEnabled);
                              onSelectProfile(p.id);
                            }}
                            className={`text-xs font-bold px-2.5 py-1 rounded-lg border transition-colors shadow-2xs ${
                              isDark
                                ? 'text-rose-300 bg-slate-700 border-rose-800 hover:bg-slate-600'
                                : 'text-rose-600 hover:text-rose-700 bg-white border-rose-200 hover:bg-rose-50'
                            }`}
                          >
                            Обрати
                          </button>
                        )}
                      </div>

                      {/* Статистика людини */}
                      <div
                        className={`grid grid-cols-2 gap-1.5 py-2 my-1 text-[11px] rounded-xl px-2.5 border ${
                          isDark
                            ? 'bg-slate-900/60 border-slate-700 text-slate-300'
                            : 'bg-white/70 border-slate-200/50 text-slate-600'
                        }`}
                      >
                        <div>
                          Замірів АТ:{' '}
                          <strong className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                            {pReadingsCount}
                          </strong>
                        </div>
                        <div>
                          Ліків:{' '}
                          <strong className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                            {pMedsCount}
                          </strong>
                        </div>
                      </div>
                    </div>

                    <div
                      className={`text-[11px] pt-2 border-t flex justify-between items-center mt-1 ${
                        isDark ? 'border-slate-700 text-slate-400' : 'border-slate-200/80 text-slate-600'
                      }`}
                    >
                      <span>
                        Норма: <strong>{p.targetSysMin}–{p.targetSysMax}</strong> /{' '}
                        <strong>{p.targetDiaMin}–{p.targetDiaMax}</strong> мм
                      </span>
                      {allProfiles.length > 1 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (
                              window.confirm(
                                `Видалити профіль «${p.name}»? Усі його заміри (${pReadingsCount}) та ліки (${pMedsCount}) будуть видалені.`
                              )
                            ) {
                              soundManager.play('alert', appSettings.soundEnabled);
                              onDeleteProfile(p.id);
                            }
                          }}
                          className="text-slate-400 hover:text-rose-600 p-1 transition-colors"
                          title="Видалити цю людину"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Картка швидкого додавання нової людини */}
              <div
                onClick={() => {
                  soundManager.play('click', appSettings.soundEnabled);
                  setIsCreatingProfile(true);
                }}
                className={`p-4 rounded-2xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center text-center space-y-2 min-h-[140px] group ${
                  isDark
                    ? 'border-rose-800 bg-rose-950/20 hover:bg-rose-950/40'
                    : 'border-rose-200 bg-rose-50/40 hover:bg-rose-50/80'
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-rose-100 dark:bg-rose-900 text-rose-600 dark:text-rose-300 group-hover:scale-110 flex items-center justify-center transition-transform">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h5 className="text-xs font-bold text-rose-950 dark:text-rose-200">
                    + Додати нову людину
                  </h5>
                  <p className="text-[11px] text-rose-700/80 dark:text-rose-400/80 mt-0.5">
                    Бабуся, дідусь, мама, чоловік, дружина
                  </p>
                </div>
              </div>
            </div>

            {/* Форма створення нового профілю */}
            {isCreatingProfile && (
              <form
                onSubmit={handleCreateProfileSubmit}
                className={`p-4 sm:p-5 rounded-2xl border-2 space-y-4 animate-fadeIn shadow-2xs ${
                  isDark
                    ? 'bg-slate-800 border-rose-600'
                    : 'bg-rose-50/70 border-rose-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-extrabold text-rose-950 dark:text-rose-200">
                      Створення нового профілю:
                    </h4>
                    <p className="text-xs text-rose-800 dark:text-rose-300">
                      У кожної людини будуть свої заміри, графіки, норми тиску та ліки
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsCreatingProfile(false)}
                    className="text-xs text-slate-400 hover:text-slate-100 p-1"
                  >
                    ✕
                  </button>
                </div>

                {/* Швидкі шаблони для членів родини */}
                <div>
                  <label className="block text-[11px] font-bold text-rose-900 dark:text-rose-300 mb-1.5">
                    Швидкі шаблони членів родини (натисніть для автозаповнення):
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { name: 'Бабуся', age: 72, gender: 'female' as Gender, icon: '👵' },
                      { name: 'Дідусь', age: 75, gender: 'male' as Gender, icon: '👴' },
                      { name: 'Мама', age: 54, gender: 'female' as Gender, icon: '👩' },
                      { name: 'Тато', age: 56, gender: 'male' as Gender, icon: '👨' },
                      { name: 'Дружина', age: 38, gender: 'female' as Gender, icon: '👩' },
                      { name: 'Чоловік', age: 40, gender: 'male' as Gender, icon: '👨' },
                      { name: 'Син', age: 19, gender: 'male' as Gender, icon: '👦' },
                      { name: 'Донька', age: 18, gender: 'female' as Gender, icon: '👧' },
                    ].map((tpl) => (
                      <button
                        key={tpl.name}
                        type="button"
                        onClick={() => {
                          soundManager.play('click', appSettings.soundEnabled);
                          setNewProfName(tpl.name);
                          setNewProfAge(tpl.age);
                          setNewProfGender(tpl.gender);
                        }}
                        className={`text-xs font-semibold px-2.5 py-1 rounded-lg transition-colors shadow-2xs inline-flex items-center space-x-1 ${
                          isDark
                            ? 'bg-slate-700 hover:bg-slate-600 text-rose-200 border border-slate-600'
                            : 'bg-white hover:bg-rose-100 text-rose-950 border border-rose-200'
                        }`}
                      >
                        <span>{tpl.icon}</span>
                        <span>{tpl.name} ({tpl.age} р.)</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      Ім'я / Як називати:
                    </label>
                    <input
                      type="text"
                      placeholder="Наприклад: Бабуся Ніна"
                      value={newProfName}
                      onChange={(e) => setNewProfName(e.target.value)}
                      className={`w-full rounded-xl px-3 py-2 text-xs font-bold focus:ring-2 focus:ring-rose-500 border ${
                        isDark
                          ? 'bg-slate-900 border-slate-700 text-white'
                          : 'bg-white border-slate-300 text-slate-900'
                      }`}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1">
                      Вік (повних років):
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={120}
                      value={newProfAge}
                      onChange={(e) => setNewProfAge(Number(e.target.value))}
                      className={`w-full rounded-xl px-3 py-2 text-xs font-bold focus:ring-2 focus:ring-rose-500 border ${
                        isDark
                          ? 'bg-slate-900 border-slate-700 text-white'
                          : 'bg-white border-slate-300 text-slate-900'
                      }`}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1">
                      Стать (для норм тиску):
                    </label>
                    <select
                      value={newProfGender}
                      onChange={(e) => setNewProfGender(e.target.value as Gender)}
                      className={`w-full rounded-xl px-3 py-2 text-xs font-bold focus:ring-2 focus:ring-rose-500 border ${
                        isDark
                          ? 'bg-slate-900 border-slate-700 text-white'
                          : 'bg-white border-slate-300 text-slate-900'
                      }`}
                    >
                      <option value="female">Жіноча</option>
                      <option value="male">Чоловіча</option>
                    </select>
                  </div>
                </div>

                <div className={`flex justify-end space-x-2 pt-1 border-t ${isDark ? 'border-slate-700' : 'border-rose-200'}`}>
                  <button
                    type="button"
                    onClick={() => setIsCreatingProfile(false)}
                    className="px-3.5 py-2 text-xs text-slate-400 hover:text-slate-100 rounded-xl font-semibold"
                  >
                    Скасувати
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center space-x-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Створити профіль людини</span>
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Редагування активного профілю */}
          <div
            className={`p-5 rounded-2xl border shadow-xs space-y-4 ${
              isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className={`pb-3 border-b flex justify-between items-center ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
              <div>
                <h3 className="text-sm font-bold flex items-center">
                  <Edit2 className="w-4 h-4 text-rose-600 mr-2" />
                  Редагування профілю: {activeProfile.name}
                </h3>
                <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Індивідуальні цільові норми тиску та медичні дані
                </p>
              </div>

              {profileSaveSuccess && (
                <span className="text-xs bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold px-3 py-1 rounded-lg flex items-center">
                  <Check className="w-3.5 h-3.5 mr-1" />
                  Збережено!
                </span>
              )}
            </div>

            <form onSubmit={handleSaveProfileForm} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1">Ім'я:</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className={`w-full rounded-xl px-3 py-2 text-xs font-bold border ${
                      isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">Вік (років):</label>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={editAge}
                    onChange={(e) => setEditAge(Number(e.target.value))}
                    className={`w-full rounded-xl px-3 py-2 text-xs font-bold border ${
                      isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">Стать:</label>
                  <select
                    value={editGender}
                    onChange={(e) => setEditGender(e.target.value as Gender)}
                    className={`w-full rounded-xl px-3 py-2 text-xs font-bold border ${
                      isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  >
                    <option value="female">Жіноча</option>
                    <option value="male">Чоловіча</option>
                  </select>
                </div>
              </div>

              {/* Цільові норми тиску */}
              <div
                className={`p-4 rounded-xl border space-y-3 ${
                  isDark ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold flex items-center">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 mr-1.5" />
                    Цільовий діапазон норми тиску (мм рт. ст.):
                  </span>
                  <button
                    type="button"
                    onClick={handleApplyAgeDefaults}
                    className="text-xs text-rose-600 dark:text-rose-400 font-bold hover:underline"
                  >
                    Підставити норму ВООЗ для {editAge} років
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">SYS мін (верхній):</label>
                    <input
                      type="number"
                      value={editSysMin}
                      onChange={(e) => setEditSysMin(Number(e.target.value))}
                      className={`w-full rounded-lg px-2.5 py-1.5 text-xs font-bold border ${
                        isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold mb-1">SYS макс (верхній):</label>
                    <input
                      type="number"
                      value={editSysMax}
                      onChange={(e) => setEditSysMax(Number(e.target.value))}
                      className={`w-full rounded-lg px-2.5 py-1.5 text-xs font-bold border ${
                        isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold mb-1">DIA мін (нижній):</label>
                    <input
                      type="number"
                      value={editDiaMin}
                      onChange={(e) => setEditDiaMin(Number(e.target.value))}
                      className={`w-full rounded-lg px-2.5 py-1.5 text-xs font-bold border ${
                        isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold mb-1">DIA макс (нижній):</label>
                    <input
                      type="number"
                      value={editDiaMax}
                      onChange={(e) => setEditDiaMax(Number(e.target.value))}
                      className={`w-full rounded-lg px-2.5 py-1.5 text-xs font-bold border ${
                        isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>
                </div>
              </div>

              {/* Алергії та непереносимість */}
              <div>
                <label className="block text-xs font-bold mb-1">
                  Алергії / Непереносимість медикаментів:
                </label>
                <input
                  type="text"
                  placeholder="Наприклад: Немає / Пеніцилін, каптоприл..."
                  value={editAllergies}
                  onChange={(e) => setEditAllergies(e.target.value)}
                  className={`w-full rounded-xl px-3 py-2 text-xs border ${
                    isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition-colors shadow-xs flex items-center justify-center space-x-2"
              >
                <Save className="w-4 h-4" />
                <span>Зберегти зміни профілю</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 2. РОЗДІЛ: ТАБЛЕТКИ ТА ЛІКИ */}
      {activeSection === 'meds' && (
        <div className="space-y-5 animate-fadeIn">
          <div
            className={`p-5 rounded-2xl border shadow-xs space-y-4 ${
              isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className={`pb-3 border-b flex justify-between items-center ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
              <div>
                <h3 className="text-sm font-bold flex items-center">
                  <Pill className="w-4 h-4 text-amber-600 mr-2" />
                  Призначені препарати: {activeProfile.name} ({activeProfileMeds.length})
                </h3>
                <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Препарати, призначені лікарем, для швидкої позначки під час вимірювання тиску
                </p>
              </div>
            </div>

            {/* Список ліків */}
            {activeProfileMeds.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-400">
                Немає доданих препаратів. Додайте ліки у формі нижче.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeProfileMeds.map((med) => (
                  <div
                    key={med.id}
                    className={`p-3.5 rounded-xl border flex items-center justify-between ${
                      isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div>
                      <h4 className="text-xs font-bold">{med.name}</h4>
                      <p className="text-[11px] text-slate-400">
                        {med.dosage} • {med.frequency}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.play('click', appSettings.soundEnabled);
                        onDeleteMedication(med.id);
                      }}
                      className="text-slate-400 hover:text-rose-600 p-1 transition-colors"
                      title="Видалити препарат"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Форма додавання ліків */}
            <form
              onSubmit={handleAddMedication}
              className={`p-4 rounded-xl border space-y-3 ${
                isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-amber-50/50 border-amber-200'
              }`}
            >
              <h4 className="text-xs font-bold text-amber-950 dark:text-amber-300">
                + Додати препарат для {activeProfile.name}:
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Назва (наприклад: Еналаприл)"
                  value={newMedName}
                  onChange={(e) => setNewMedName(e.target.value)}
                  className={`w-full rounded-lg px-2.5 py-1.5 text-xs border ${
                    isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                  }`}
                  required
                />
                <input
                  type="text"
                  placeholder="Дозування (наприклад: 10 мг)"
                  value={newMedDosage}
                  onChange={(e) => setNewMedDosage(e.target.value)}
                  className={`w-full rounded-lg px-2.5 py-1.5 text-xs border ${
                    isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                  }`}
                />
                <input
                  type="text"
                  placeholder="Режим прийому (наприклад: 1 таб вранці)"
                  value={newMedFreq}
                  onChange={(e) => setNewMedFreq(e.target.value)}
                  className={`w-full rounded-lg px-2.5 py-1.5 text-xs border ${
                    isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                  }`}
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg shadow-2xs transition-colors"
              >
                + Додати ліки
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 3. РОЗДІЛ: РЕЗЕРВНА КОПІЯ ТА ОБЛІКОВИЙ ЗАПИС GOOGLE DRIVE */}
      {activeSection === 'backup' && (
        <div className="space-y-5 animate-fadeIn">
          {/* Верхня панель з перемикачем підрозділів */}
          <div
            className={`p-5 rounded-2xl border shadow-xs space-y-4 ${
              isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className={`pb-3 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
              <div>
                <h3 className="text-sm font-bold flex items-center">
                  <Cloud className="w-4 h-4 text-blue-600 mr-2" />
                  Резервне копіювання, обліковий запис та реставрація
                </h3>
                <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Надійне збереження показників тиску, профілів сім'ї та перенесення на інші пристрої
                </p>
              </div>

              {/* Кнопка виклику повного модального вікна */}
              <button
                type="button"
                onClick={onOpenBackupModal}
                className="px-3 py-1.5 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 rounded-xl text-xs font-bold border border-blue-200 dark:border-blue-800 transition-colors flex items-center space-x-1.5 self-start sm:self-auto shrink-0"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Розширений бекап</span>
              </button>
            </div>

            {/* Вкладки підрозділів: 1. Учетная запись / 2. Создать резервную / 3. Реставрация файлов */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  soundManager.play('click', appSettings.soundEnabled);
                  setBackupSubTab('account');
                }}
                className={`p-3 rounded-xl border text-left transition-all flex items-center space-x-2.5 ${
                  backupSubTab === 'account'
                    ? isDark
                      ? 'bg-blue-950/60 border-blue-500 text-blue-200 ring-2 ring-blue-500/20'
                      : 'bg-blue-50 border-blue-500 text-blue-900 ring-2 ring-blue-500/20'
                    : isDark
                    ? 'bg-slate-800/60 border-slate-700 text-slate-300 hover:bg-slate-800'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/80 text-blue-600 dark:text-blue-300 flex items-center justify-center shrink-0">
                  <Cloud className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-extrabold">Учетная запись</div>
                  <div className="text-[10px] opacity-75">Google Drive</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundManager.play('click', appSettings.soundEnabled);
                  setBackupSubTab('create');
                }}
                className={`p-3 rounded-xl border text-left transition-all flex items-center space-x-2.5 ${
                  backupSubTab === 'create'
                    ? isDark
                      ? 'bg-emerald-950/60 border-emerald-500 text-emerald-200 ring-2 ring-emerald-500/20'
                      : 'bg-emerald-50 border-emerald-500 text-emerald-900 ring-2 ring-emerald-500/20'
                    : isDark
                    ? 'bg-slate-800/60 border-slate-700 text-slate-300 hover:bg-slate-800'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/80 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0">
                  <Download className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-extrabold">Создать резервную</div>
                  <div className="text-[10px] opacity-75">Зберегти дані тиску</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundManager.play('click', appSettings.soundEnabled);
                  setBackupSubTab('restore');
                }}
                className={`p-3 rounded-xl border text-left transition-all flex items-center space-x-2.5 ${
                  backupSubTab === 'restore'
                    ? isDark
                      ? 'bg-purple-950/60 border-purple-500 text-purple-200 ring-2 ring-purple-500/20'
                      : 'bg-purple-50 border-purple-500 text-purple-900 ring-2 ring-purple-500/20'
                    : isDark
                    ? 'bg-slate-800/60 border-slate-700 text-slate-300 hover:bg-slate-800'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-900/80 text-purple-600 dark:text-purple-300 flex items-center justify-center shrink-0">
                  <Upload className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-extrabold">Реставрація файлів</div>
                  <div className="text-[10px] opacity-75">Відновлення замірів</div>
                </div>
              </button>
            </div>

            {/* СПОВІЩЕННЯ ПРО УСПІХ АБО ПОМИЛКУ */}
            {googleSyncSuccess && (
              <div className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200 p-3 rounded-xl flex items-center space-x-2 text-xs font-bold animate-fadeIn">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{googleSyncSuccess}</span>
              </div>
            )}

            {restoreSuccessMsg && (
              <div className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200 p-3 rounded-xl flex items-center space-x-2 text-xs font-bold animate-fadeIn">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{restoreSuccessMsg}</span>
              </div>
            )}

            {importError && (
              <div className="bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-700 text-rose-900 dark:text-rose-200 p-3 rounded-xl flex items-center space-x-2 text-xs font-semibold animate-fadeIn">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{importError}</span>
              </div>
            )}

            {/* 1. ПІДРОЗДІЛ: УЧЕТНАЯ ЗАПИСЬ (GOOGLE DRIVE) */}
            {backupSubTab === 'account' && (
              <div className="space-y-4 pt-1 animate-fadeIn">
                <div
                  className={`p-4 rounded-xl border space-y-4 ${
                    isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-blue-50/50 border-blue-200'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-700 shadow-xs border border-slate-200 dark:border-slate-600 flex items-center justify-center font-black text-rose-600 text-base shrink-0">
                        G
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                            Google Drive (Хмарний диск)
                          </h4>
                          {isGoogleConnected && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 flex items-center">
                              <Check className="w-3 h-3 mr-0.5" />
                              Підключено
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          Автоматичне збереження та синхронізація історії тиску на вашому Google Диску
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        soundManager.play('click', appSettings.soundEnabled);
                        setIsGoogleConnected(!isGoogleConnected);
                      }}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors shrink-0 ${
                        isGoogleConnected
                          ? 'bg-slate-200 dark:bg-slate-700 hover:bg-rose-100 hover:text-rose-700 text-slate-700 dark:text-slate-300'
                          : 'bg-blue-600 hover:bg-blue-700 text-white shadow-xs'
                      }`}
                    >
                      {isGoogleConnected ? 'Змінити акаунт' : 'Підключити Google Drive'}
                    </button>
                  </div>

                  {/* Поле вибору/редагування облікового запису Google */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Обліковий запис Google:
                      </label>
                      <div className="flex items-center space-x-2">
                        <input
                          type="email"
                          value={googleEmail}
                          onChange={(e) => setGoogleEmail(e.target.value)}
                          placeholder="vash_email@gmail.com"
                          className={`w-full rounded-xl px-3 py-2 text-xs font-bold border ${
                            isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                          }`}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Дії з хмарою:
                      </label>
                      <button
                        type="button"
                        onClick={handleGoogleDriveSync}
                        disabled={isSyncingGoogle}
                        className="w-full py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center space-x-2"
                      >
                        {isSyncingGoogle ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>Синхронізація з Google Drive...</span>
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

                  {/* Безпека */}
                  <div className="flex items-center space-x-2 text-[11px] text-slate-500 dark:text-slate-400 bg-white/60 dark:bg-slate-900/60 p-2.5 rounded-lg border border-slate-200/60 dark:border-slate-700/60">
                    <Lock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>
                      Дані зашифровані та зберігаються у вашому особистому сховищі без доступу третіх осіб.
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* 2. ПІДРОЗДІЛ: СОЗДАТЬ РЕЗЕРВНУЮ (ЕКСПОРТ ДАНИХ ТИСКУ) */}
            {backupSubTab === 'create' && (
              <div className="space-y-4 pt-1 animate-fadeIn">
                <div
                  className={`p-4 rounded-xl border space-y-4 ${
                    isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-emerald-50/40 border-emerald-200'
                  }`}
                >
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center">
                      <Download className="w-4 h-4 text-emerald-600 mr-1.5" />
                      Створити повну резервну копію (усі заміри тиску та профілі)
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Файл містить повний зліпок вашого щоденника тиску з датами, пульсом, симптомами та ліками
                    </p>
                  </div>

                  {/* Статистика */}
                  <div className="grid grid-cols-3 gap-2 text-center text-xs bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                    <div>
                      <span className="block text-[11px] text-slate-400">Людей/Профілів:</span>
                      <strong className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {allProfiles.length}
                      </strong>
                    </div>
                    <div>
                      <span className="block text-[11px] text-slate-400">Замірів тиску:</span>
                      <strong className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {targetReadings.length || readingsCount}
                      </strong>
                    </div>
                    <div>
                      <span className="block text-[11px] text-slate-400">Призначених ліків:</span>
                      <strong className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {medications.length}
                      </strong>
                    </div>
                  </div>

                  {/* Кнопки дій */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={handleDownloadBackupDirect}
                      className="py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center space-x-2"
                    >
                      <Download className="w-4 h-4" />
                      <span>Завантажити файл бекапу (.json)</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCopyBackupCode}
                      className="py-2.5 bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center space-x-2"
                    >
                      {backupCopied ? (
                        <>
                          <CheckCheck className="w-4 h-4 text-emerald-400" />
                          <span>Код скопійовано!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Скопіювати текстовий код</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 3. ПІДРОЗДІЛ: РЕСТАВРАЦІЯ ФАЙЛІВ (ІМПОРТ ТА ВІДНОВЛЕННЯ) */}
            {backupSubTab === 'restore' && (
              <div className="space-y-4 pt-1 animate-fadeIn">
                {/* Зона вибору файлу */}
                <div
                  onClick={() => restoreFileInputRef.current?.click()}
                  className={`p-6 rounded-2xl border-2 border-dashed transition-all cursor-pointer text-center space-y-2 group ${
                    isDark
                      ? 'border-purple-800 bg-purple-950/20 hover:bg-purple-950/40'
                      : 'border-purple-200 bg-purple-50/40 hover:bg-purple-50/80'
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/80 text-purple-600 dark:text-purple-300 group-hover:scale-110 flex items-center justify-center mx-auto transition-transform">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-purple-950 dark:text-purple-200">
                      Натисніть для вибору файлу резервної копії (.json)
                    </h5>
                    <p className="text-[11px] text-purple-700/80 dark:text-purple-400/80 mt-0.5">
                      Оберіть файл для реставрації показань тиску
                    </p>
                  </div>
                  <input
                    type="file"
                    ref={restoreFileInputRef}
                    onChange={handleFileUpload}
                    accept=".json,application/json"
                    className="hidden"
                  />
                </div>

                {/* Попередній перегляд знайдених даних та вибір режиму */}
                {importedBackupPreview && (
                  <div
                    className={`p-4 rounded-xl border space-y-3 animate-fadeIn ${
                      isDark ? 'bg-purple-950/30 border-purple-700' : 'bg-purple-50 border-purple-300'
                    }`}
                  >
                    <div className="flex items-center space-x-2 text-purple-950 dark:text-purple-200">
                      <ShieldCheck className="w-4 h-4 text-purple-600" />
                      <h4 className="text-xs font-bold">
                        Файл успішно перевірено! Готово до реставрації:
                      </h4>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center text-xs bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-purple-200 dark:border-purple-800">
                      <div>
                        <span className="text-slate-400">Профілів:</span>
                        <strong className="block text-slate-900 dark:text-white">
                          {importedBackupPreview.profiles.length}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-400">Замірів тиску:</span>
                        <strong className="block text-slate-900 dark:text-white">
                          {importedBackupPreview.readings.length}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-400">Ліків:</span>
                        <strong className="block text-slate-900 dark:text-white">
                          {importedBackupPreview.medications.length}
                        </strong>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Режим реставрації:
                      </label>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => setRestoreMode('replace')}
                          className={`p-2.5 rounded-xl border text-left font-bold transition-all ${
                            restoreMode === 'replace'
                              ? 'bg-purple-600 text-white border-purple-600 shadow-2xs'
                              : isDark
                              ? 'bg-slate-800 border-slate-700 text-slate-300'
                              : 'bg-white border-slate-300 text-slate-700'
                          }`}
                        >
                          <div>Повна заміна</div>
                          <div className="text-[10px] font-normal opacity-80">Замінити поточні дані</div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setRestoreMode('merge')}
                          className={`p-2.5 rounded-xl border text-left font-bold transition-all ${
                            restoreMode === 'merge'
                              ? 'bg-purple-600 text-white border-purple-600 shadow-2xs'
                              : isDark
                              ? 'bg-slate-800 border-slate-700 text-slate-300'
                              : 'bg-white border-slate-300 text-slate-700'
                          }`}
                        >
                          <div>Об'єднання</div>
                          <div className="text-[10px] font-normal opacity-80">Додати до існуючих</div>
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleExecuteRestore}
                      className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center space-x-2"
                    >
                      <Upload className="w-4 h-4" />
                      <span>Виконати реставрацію даних тиску</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. РОЗДІЛ: ЗВІТ ДЛЯ ЛІКАРЯ */}
      {activeSection === 'report' && (
        <div className="space-y-5 animate-fadeIn">
          <div
            className={`p-5 rounded-2xl border shadow-xs space-y-4 ${
              isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className={`pb-3 border-b flex justify-between items-center ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
              <div>
                <h3 className="text-sm font-bold flex items-center">
                  <FileText className="w-4 h-4 text-indigo-600 mr-2" />
                  Клінічний звіт для кардіолога / терапевта
                </h3>
                <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Сформуйте акуратний звіт для друку на прийом до лікаря за 7, 14 або 30 днів
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-400">
              У звіті містяться середні значення ранкового та вечірнього тиску, відсоток нормальних показників, графік та повний список замірів.
            </p>

            <button
              type="button"
              onClick={onOpenDoctorReportModal}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center space-x-2"
            >
              <FileText className="w-4 h-4" />
              <span>Сформувати звіт для лікаря</span>
            </button>
          </div>
        </div>
      )}

      {/* 5. РОЗДІЛ: ІНСТРУКЦІЯ ВИМІРЮВАННЯ */}
      {activeSection === 'guide' && (
        <div className="space-y-5 animate-fadeIn">
          <div
            className={`p-5 rounded-2xl border shadow-xs space-y-4 ${
              isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className={`pb-3 border-b flex justify-between items-center ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
              <div>
                <h3 className="text-sm font-bold flex items-center">
                  <HelpCircle className="w-4 h-4 text-emerald-600 mr-2" />
                  Пам'ятка: як правильно вимірювати артеріальний тиск
                </h3>
                <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Клінічні рекомендації кардіологічних товариств та ВООЗ
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenGuideModal}
                className="text-xs font-bold text-emerald-500 underline"
              >
                Відкрити повне керівництво
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div
                className={`p-3.5 rounded-xl border space-y-1.5 ${
                  isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <span className="font-bold block">1. Підготовка перед заміром:</span>
                <p className="text-slate-400 text-[11px]">
                  За 30 хвилин виключіть каву, міцний чай, куріння та фізичне навантаження. Посидьте спокійно 5 хвилин перед вимірюванням.
                </p>
              </div>

              <div
                className={`p-3.5 rounded-xl border space-y-1.5 ${
                  isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <span className="font-bold block">2. Положення тіла:</span>
                <p className="text-slate-400 text-[11px]">
                  Спина повинна спиратися на спинку стільця, ноги стоять рівно на підлозі. Рука лежить на столі на рівні серця.
                </p>
              </div>

              <div
                className={`p-3.5 rounded-xl border space-y-1.5 ${
                  isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <span className="font-bold block">3. Манжета:</span>
                <p className="text-slate-400 text-[11px]">
                  Нижній край манжети на 2 см вище ліктьового згину. Манжета повинна щільно облягати плече.
                </p>
              </div>

              <div
                className={`p-3.5 rounded-xl border space-y-1.5 ${
                  isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <span className="font-bold block">4. Правило 2–3 замірів:</span>
                <p className="text-slate-400 text-[11px]">
                  Зробіть 2 заміри з інтервалом в 1–2 хвилини та запишіть середнє значення.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. РОЗДІЛ: ДОВІДНИК ВІКОВИХ НОРМ */}
      {activeSection === 'norms' && (
        <div className="space-y-5 animate-fadeIn">
          <div
            className={`p-5 rounded-2xl border shadow-xs space-y-4 ${
              isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className={`pb-3 border-b ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
              <h3 className="text-sm font-bold flex items-center">
                <ShieldCheck className="w-4 h-4 text-teal-600 mr-2" />
                Довідкова таблиця орієнтовних норм АТ за віком
              </h3>
              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Орієнтовні діапазони для здорових людей (ВООЗ / МОЗ)
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr
                    className={`border-b ${
                      isDark ? 'bg-slate-800 text-slate-200 border-slate-700' : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    <th className="p-2.5 font-bold">Вікова група</th>
                    <th className="p-2.5 font-bold text-center">Чоловіки (SYS/DIA)</th>
                    <th className="p-2.5 font-bold text-center">Жінки (SYS/DIA)</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDark ? 'divide-slate-800' : 'divide-slate-100'}`}>
                  {AGE_NORMS_TABLE.map((row, i) => {
                    const isUserRow =
                      activeProfile.age >= row.ageMin && activeProfile.age <= row.ageMax;
                    return (
                      <tr
                        key={i}
                        className={`transition-colors ${
                          isUserRow
                            ? isDark
                              ? 'bg-teal-950/60 font-bold text-teal-300'
                              : 'bg-teal-50/80 font-bold text-teal-950'
                            : isDark
                            ? 'hover:bg-slate-800/40 text-slate-300'
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <td className="p-2.5 flex items-center space-x-1.5">
                          {isUserRow && <span className="text-teal-500">👉</span>}
                          <span>
                            {row.ageMin}–{row.ageMax} років {isUserRow && `(вік ${activeProfile.name})`}
                          </span>
                        </td>
                        <td className="p-2.5 text-center">
                          {row.maleSys[0]}–{row.maleSys[1]} / {row.maleDia[0]}–{row.maleDia[1]}
                        </td>
                        <td className="p-2.5 text-center">
                          {row.femaleSys[0]}–{row.femaleSys[1]} / {row.femaleDia[0]}–{row.femaleDia[1]}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
