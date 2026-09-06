import React, { useState, useEffect, useMemo } from 'react';
import {
  Activity,
  Heart,
  Plus,
  Settings,
  Pill,
  BookOpen,
  LineChart,
  Home,
  ShieldCheck,
  Sparkles,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Palette,
} from 'lucide-react';
import {
  AppSettings,
  BackgroundTheme,
  BackupData,
  BpReading,
  Gender,
  Medication,
  UserProfile,
} from './types';
import {
  loadAppData,
  saveAppData,
  loadAppSettings,
  saveAppSettings,
  DEFAULT_APP_SETTINGS,
} from './utils/storageUtils';
import { getNormsForAge, getInitialDemoProfile } from './utils/bloodPressureUtils';
import { soundManager } from './utils/soundUtils';
import { getTranslation } from './utils/translations';

// Компоненти
import { Header, NavigationTab } from './components/Header';
import { StatusAlertBanner } from './components/StatusAlertBanner';
import { QuickAddReadingBar } from './components/QuickAddReadingBar';
import { StatsOverview } from './components/StatsOverview';
import { BpChart } from './components/BpChart';
import { ReadingsList } from './components/ReadingsList';
import { RecordReadingView } from './components/RecordReadingView';
import { SettingsView } from './components/SettingsView';
import { BackgroundWatermark } from './components/BackgroundWatermark';

// Модальні вікна
import { AddReadingModal } from './components/AddReadingModal';
import { ProfileModal } from './components/ProfileModal';
import { BackupRestoreModal } from './components/BackupRestoreModal';
import { MedicationsManagerModal } from './components/MedicationsManagerModal';
import { DoctorReportModal } from './components/DoctorReportModal';
import { MeasuringGuideModal } from './components/MeasuringGuideModal';
import { PressureAdviceModal } from './components/PressureAdviceModal';

export default function App() {
  // Налаштування теми, звуку та фону
  const [appSettings, setAppSettings] = useState<AppSettings>(() => loadAppSettings());

  // Активна вкладка додатку ('home' | 'chart' | 'journal' | 'record' | 'settings')
  const [currentTab, setCurrentTab] = useState<NavigationTab>('home');

  // Завантаження збереженого стану даних
  const [appData, setAppData] = useState(() => loadAppData());
  const { profiles, activeProfileId, readings, medications } = appData;

  // Модальні вікна
  const [isAddReadingOpen, setIsAddReadingOpen] = useState<boolean>(false);
  const [editingReading, setEditingReading] = useState<BpReading | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState<boolean>(false);
  const [isBackupModalOpen, setIsBackupModalOpen] = useState<boolean>(false);
  const [isMedicationsModalOpen, setIsMedicationsModalOpen] = useState<boolean>(false);
  const [isDoctorReportModalOpen, setIsDoctorReportModalOpen] = useState<boolean>(false);
  const [isGuideModalOpen, setIsGuideModalOpen] = useState<boolean>(false);
  const [isAdviceModalOpen, setIsAdviceModalOpen] = useState<boolean>(false);

  // Збереження змін у LocalStorage при оновленні appData
  useEffect(() => {
    saveAppData(appData);
  }, [appData]);

  // Збереження налаштувань теми, звуку та фону
  useEffect(() => {
    saveAppSettings(appSettings);
  }, [appSettings]);

  // Оновлення налаштувань додатку
  const handleUpdateAppSettings = (newSettings: Partial<AppSettings>) => {
    setAppSettings((prev) => ({
      ...prev,
      ...newSettings,
    }));
  };

  // Активний профіль
  const activeProfile = useMemo(() => {
    return (
      profiles.find((p) => p.id === activeProfileId) ||
      profiles[0] ||
      getInitialDemoProfile()
    );
  }, [profiles, activeProfileId]);

  // Записи тиску тільки для поточного активного профілю
  const activeProfileReadings = useMemo(() => {
    return readings.filter((r) => r.profileId === activeProfile.id);
  }, [readings, activeProfile.id]);

  // Останній замір тиску
  const latestReading = useMemo(() => {
    if (activeProfileReadings.length === 0) return null;
    const sorted = [...activeProfileReadings].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
    return sorted[0];
  }, [activeProfileReadings]);

  // Обробники дій з профілями
  const handleSelectProfile = (id: string) => {
    soundManager.play('click', appSettings.soundEnabled);
    setAppData((prev) => ({ ...prev, activeProfileId: id }));
  };

  const handleSaveProfile = (updatedProfile: UserProfile) => {
    soundManager.play('success', appSettings.soundEnabled);
    setAppData((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) => (p.id === updatedProfile.id ? updatedProfile : p)),
    }));
  };

  const handleCreateNewProfile = (name: string, age: number, gender: Gender) => {
    soundManager.play('success', appSettings.soundEnabled);
    const norm = getNormsForAge(age, gender);
    const newProfile: UserProfile = {
      id: `profile_${Date.now()}`,
      name,
      age,
      gender,
      targetSysMin: norm.sysMin,
      targetSysMax: norm.sysMax,
      targetDiaMin: norm.diaMin,
      targetDiaMax: norm.diaMax,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setAppData((prev) => ({
      ...prev,
      profiles: [...prev.profiles, newProfile],
      activeProfileId: newProfile.id,
    }));
  };

  const handleDeleteProfile = (id: string) => {
    if (profiles.length <= 1) return;
    soundManager.play('alert', appSettings.soundEnabled);
    setAppData((prev) => {
      const remaining = prev.profiles.filter((p) => p.id !== id);
      return {
        ...prev,
        profiles: remaining,
        activeProfileId: prev.activeProfileId === id ? remaining[0].id : prev.activeProfileId,
        readings: prev.readings.filter((r) => r.profileId !== id),
        medications: prev.medications.filter((m) => m.profileId !== id),
      };
    });
  };

  // Додавання / Редагування заміру тиску
  const handleSaveReading = (readingData: Omit<BpReading, 'id'>) => {
    soundManager.play('success', appSettings.soundEnabled);
    if (editingReading) {
      setAppData((prev) => ({
        ...prev,
        readings: prev.readings.map((r) =>
          r.id === editingReading.id ? { ...readingData, id: editingReading.id } : r
        ),
      }));
      setEditingReading(null);
    } else {
      const newReading: BpReading = {
        ...readingData,
        id: `reading_${Date.now()}`,
      };
      setAppData((prev) => ({
        ...prev,
        readings: [newReading, ...prev.readings],
      }));
    }
  };

  const handleEditReading = (reading: BpReading) => {
    soundManager.play('click', appSettings.soundEnabled);
    setEditingReading(reading);
    setIsAddReadingOpen(true);
  };

  const handleDeleteReading = (id: string) => {
    soundManager.play('alert', appSettings.soundEnabled);
    setAppData((prev) => ({
      ...prev,
      readings: prev.readings.filter((r) => r.id !== id),
    }));
  };

  // Медикаменти
  const handleSaveMedication = (med: Medication) => {
    soundManager.play('success', appSettings.soundEnabled);
    setAppData((prev) => {
      const exists = prev.medications.some((m) => m.id === med.id);
      return {
        ...prev,
        medications: exists
          ? prev.medications.map((m) => (m.id === med.id ? med : m))
          : [...prev.medications, med],
      };
    });
  };

  const handleDeleteMedication = (id: string) => {
    soundManager.play('alert', appSettings.soundEnabled);
    setAppData((prev) => ({
      ...prev,
      medications: prev.medications.filter((m) => m.id !== id),
    }));
  };

  // Відновлення з резервної копії
  const handleRestoreBackup = (backup: BackupData, mode: 'replace' | 'merge') => {
    soundManager.play('success', appSettings.soundEnabled);
    if (mode === 'replace') {
      setAppData({
        profiles: backup.profiles,
        activeProfileId: backup.activeProfileId || backup.profiles[0]?.id || '',
        readings: backup.readings,
        medications: backup.medications || [],
      });
    } else {
      setAppData((prev) => {
        const existingProfileIds = new Set(prev.profiles.map((p) => p.id));
        const newProfiles = backup.profiles.filter((p) => !existingProfileIds.has(p.id));
        const existingReadingIds = new Set(prev.readings.map((r) => r.id));
        const newReadings = backup.readings.filter((r) => !existingReadingIds.has(r.id));
        const existingMedIds = new Set(prev.medications.map((m) => m.id));
        const newMeds = (backup.medications || []).filter((m) => !existingMedIds.has(m.id));

        return {
          profiles: [...prev.profiles, ...newProfiles],
          activeProfileId: prev.activeProfileId,
          readings: [...prev.readings, ...newReadings],
          medications: [...prev.medications, ...newMeds],
        };
      });
    }
  };

  // Визначення насичених яскравих стилів фону на основі кольорових тем та світлої/темної теми
  const isDark = appSettings.themeMode === 'dark';

  const backgroundStyles = useMemo(() => {
    if (isDark) {
      switch (appSettings.backgroundTheme) {
        case 'blue':
          return 'bg-gradient-to-b from-sky-950 via-slate-900 to-blue-900 text-slate-100';
        case 'orange':
          return 'bg-gradient-to-b from-amber-950 via-slate-900 to-orange-950 text-slate-100';
        case 'purple':
          return 'bg-gradient-to-b from-purple-950 via-slate-900 to-violet-950 text-slate-100';
        case 'emerald':
          return 'bg-gradient-to-b from-emerald-950 via-slate-900 to-teal-950 text-slate-100';
        case 'ruby':
          return 'bg-gradient-to-b from-rose-950 via-slate-900 to-red-950 text-slate-100';
        case 'white':
        default:
          return 'bg-slate-950 text-slate-100';
      }
    } else {
      switch (appSettings.backgroundTheme) {
        case 'blue':
          return 'bg-gradient-to-b from-sky-200 via-blue-100 to-cyan-50 text-slate-900';
        case 'orange':
          return 'bg-gradient-to-b from-amber-200 via-orange-100 to-yellow-50 text-slate-900';
        case 'purple':
          return 'bg-gradient-to-b from-purple-200 via-violet-100 to-fuchsia-50 text-slate-900';
        case 'emerald':
          return 'bg-gradient-to-b from-emerald-200 via-teal-100 to-green-50 text-slate-900';
        case 'ruby':
          return 'bg-gradient-to-b from-rose-200 via-pink-100 to-red-50 text-slate-900';
        case 'white':
        default:
          return 'bg-slate-50 text-slate-900';
      }
    }
  }, [isDark, appSettings.backgroundTheme]);

  const t = getTranslation(appSettings.language);

  return (
    <div
      className={`min-h-screen relative flex flex-col font-sans transition-colors duration-300 selection:bg-rose-500 selection:text-white pb-20 md:pb-8 ${backgroundStyles}`}
      id="app-root"
    >
      {/* Шапка додатку: Навігація, Тема (світла/темна), Звук, 4 фони, Профілі */}
      <Header
        currentTab={currentTab}
        onTabChange={(tab) => {
          soundManager.play('click', appSettings.soundEnabled);
          setCurrentTab(tab);
        }}
        activeProfile={activeProfile}
        allProfiles={profiles}
        onSelectProfile={handleSelectProfile}
        onCreateNewProfile={handleCreateNewProfile}
        onOpenAddReading={() => {
          setEditingReading(null);
          setIsAddReadingOpen(true);
        }}
        onOpenProfileModal={() => setIsProfileModalOpen(true)}
        onOpenBackupModal={() => setIsBackupModalOpen(true)}
        onOpenMedicationsModal={() => setIsMedicationsModalOpen(true)}
        onOpenDoctorReportModal={() => setIsDoctorReportModalOpen(true)}
        onOpenGuideModal={() => setIsGuideModalOpen(true)}
        onOpenAdviceModal={() => setIsAdviceModalOpen(true)}
        appSettings={appSettings}
        onUpdateAppSettings={handleUpdateAppSettings}
      />

      {/* Основний контент за обраною вкладкою */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-24 relative z-10">
        {/* ВКЛАДКА 1: ГОЛОВНА (Зведення, Швидке введення, Графік динаміки та Щоденник самоконтролю) */}
        {currentTab === 'home' && (
          <div className="space-y-6 animate-fadeIn">
            {/* Банер статусу останнього заміру */}
            <StatusAlertBanner
              latestReading={latestReading}
              profile={activeProfile}
              onOpenAddReading={() => {
                soundManager.play('click', appSettings.soundEnabled);
                setEditingReading(null);
                setIsAddReadingOpen(true);
              }}
              onOpenMedications={() => {
                soundManager.play('click', appSettings.soundEnabled);
                setCurrentTab('settings');
              }}
              onOpenAdvice={() => {
                soundManager.play('click', appSettings.soundEnabled);
                setIsAdviceModalOpen(true);
              }}
            />

            {/* Картка-кнопка «Порада щодо тиску та ліків» */}
            <div
              className="rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all bg-white/70 dark:bg-slate-900/50 backdrop-blur-md border border-slate-200/70 dark:border-white/10"
            >
              <div className="flex items-start space-x-3.5">
                <div className="p-3 bg-rose-500/10 dark:bg-rose-500/20 backdrop-blur-xs rounded-2xl shrink-0 text-rose-600 dark:text-rose-400">
                  <Activity className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                      {t.adviceHeroTitle}
                    </h3>
                    <span className="bg-rose-500/15 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                      {t.adviceHeroTag}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl leading-relaxed">
                    {t.adviceHeroDesc} {latestReading ? `(${latestReading.systolic}/${latestReading.diastolic})` : ''} • {activeProfile.name} ({activeProfile.age} {t.yearsOld})
                  </p>
                </div>
              </div>

              <button
                type="button"
                id="btn-main-open-advice"
                onClick={() => {
                  soundManager.play('click', appSettings.soundEnabled);
                  setIsAdviceModalOpen(true);
                }}
                className="bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs sm:text-sm px-5 py-3 rounded-xl shadow-xs transition-all shrink-0 inline-flex items-center self-stretch md:self-auto justify-center cursor-pointer"
              >
                <Pill className="w-4 h-4 mr-2 text-white" />
                <span>{t.adviceHeroBtn}</span>
              </button>
            </div>

            {/* Швидка панель введення тиску */}
            <QuickAddReadingBar
              activeProfile={activeProfile}
              allProfiles={profiles}
              onSelectProfile={handleSelectProfile}
              onSaveReading={handleSaveReading}
              onOpenDetailedModal={() => {
                soundManager.play('click', appSettings.soundEnabled);
                setCurrentTab('record');
              }}
              onOpenProfileModal={() => {
                soundManager.play('click', appSettings.soundEnabled);
                setCurrentTab('settings');
              }}
              onOpenAdvice={() => {
                soundManager.play('click', appSettings.soundEnabled);
                setIsAdviceModalOpen(true);
              }}
              medications={medications.filter((m) => m.profileId === activeProfile.id)}
            />

            {/* Зведені показники статистики */}
            <StatsOverview readings={activeProfileReadings} profile={activeProfile} language={appSettings.language} />
          </div>
        )}

        {/* ОБ'ЄДНАНА ВКЛАДКА: ГРАФІК ТА ЖУРНАЛ САМОКОНТРОЛЮ РАЗОМ */}
        {(currentTab === 'history' || currentTab === 'chart' || currentTab === 'journal') && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center">
                  <LineChart className="w-6 h-6 text-sky-600 mr-2.5 shrink-0" />
                  {t.chartAndJournal}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {t.chartAndJournalDesc} ({activeProfile.name})
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundManager.play('click', appSettings.soundEnabled);
                  setCurrentTab('record');
                }}
                className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-black px-4 py-2.5 rounded-xl transition-all flex items-center shadow-xs self-start sm:self-auto"
              >
                <Plus className="w-4 h-4 mr-1.5 stroke-[3]" />
                {t.navRecord}
              </button>
            </div>

            {/* 1. Графік динаміки тиску та пульсу */}
            <BpChart readings={activeProfileReadings} profile={activeProfile} language={appSettings.language} />

            {/* 2. Журнал самоконтролю (список замірів, фільтрація, редагування, аналітика) */}
            <div className="pt-2">
              <ReadingsList
                readings={activeProfileReadings}
                profile={activeProfile}
                language={appSettings.language}
                onEditReading={handleEditReading}
                onDeleteReading={handleDeleteReading}
                onOpenAddReading={() => {
                  soundManager.play('click', appSettings.soundEnabled);
                  setCurrentTab('record');
                }}
              />
            </div>
          </div>
        )}

        {/* ВКЛАДКА 2: ЗАПИСАТИ ПОКАЗНИКИ */}
        {currentTab === 'record' && (
          <div className="animate-fadeIn">
            <RecordReadingView
              activeProfile={activeProfile}
              allProfiles={profiles}
              onSelectProfile={handleSelectProfile}
              onSaveReading={handleSaveReading}
              onOpenProfileModal={() => setIsProfileModalOpen(true)}
              onOpenMedicationsModal={() => setIsMedicationsModalOpen(true)}
              onOpenGuideModal={() => setIsGuideModalOpen(true)}
              medications={medications.filter((m) => m.profileId === activeProfile.id)}
              onNavigateToJournal={() => setCurrentTab('home')}
            />
          </div>
        )}

        {/* ВКЛАДКА 3: НАЛАШТУВАННЯ САМОГО ДОДАТКУ */}
        {currentTab === 'settings' && (
          <div className="animate-fadeIn">
            <SettingsView
              activeProfile={activeProfile}
              allProfiles={profiles}
              medications={medications}
              appSettings={appSettings}
              onUpdateAppSettings={handleUpdateAppSettings}
              onSelectProfile={handleSelectProfile}
              onSaveProfile={handleSaveProfile}
              onCreateNewProfile={handleCreateNewProfile}
              onDeleteProfile={handleDeleteProfile}
              onSaveMedication={handleSaveMedication}
              onDeleteMedication={handleDeleteMedication}
              onOpenBackupModal={() => setIsBackupModalOpen(true)}
              onOpenDoctorReportModal={() => setIsDoctorReportModalOpen(true)}
              onOpenGuideModal={() => setIsGuideModalOpen(true)}
              onRestoreBackup={handleRestoreBackup}
              readingsCount={activeProfileReadings.length}
              allReadings={appData.readings}
            />
          </div>
        )}

        {/* Нижній інформаційний блок */}
        <div
          className={`mt-8 p-4 rounded-2xl border shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4 text-xs transition-colors ${
            isDark
              ? 'bg-slate-900/90 border-slate-800 text-slate-400'
              : 'bg-white/90 border-slate-200 text-slate-500'
          }`}
        >
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              {t.privacyBadge}
            </span>
          </div>
          <button
            onClick={() => {
              soundManager.play('click', appSettings.soundEnabled);
              setCurrentTab('settings');
            }}
            className={`flex items-center font-bold shrink-0 underline ${
              isDark ? 'text-slate-300 hover:text-white' : 'text-slate-700 hover:text-slate-950'
            }`}
          >
            <Settings className="w-3.5 h-3.5 mr-1" />
            {t.navSettings}
          </button>
        </div>
      </main>

      {/* ВОДЯНИЙ ЗНАК ТИСКУ, ТОНОМЕТРА ТА КАРДІОГРАМИ ВНИЗУ ФОНУ */}
      <BackgroundWatermark
        themeMode={appSettings.themeMode}
        backgroundTheme={appSettings.backgroundTheme}
      />

      {/* НИЖНІЙ НАВІГАЦІЙНИЙ БАР З ОБ'ЄДНАНИМ ГРАФІКОМ ТА ЖУРНАЛОМ */}
      <nav
        className={`fixed bottom-0 left-0 right-0 border-t px-2 py-2 z-40 grid grid-cols-4 gap-1 shadow-xl transition-colors backdrop-blur-md ${
          isDark
            ? 'bg-slate-900/95 border-slate-800 text-slate-300'
            : 'bg-white/95 border-slate-200 text-slate-700'
        }`}
        id="mobile-bottom-nav"
      >
        {/* 1. ГОЛОВНА */}
        <button
          type="button"
          onClick={() => {
            soundManager.play('click', appSettings.soundEnabled);
            setCurrentTab('home');
          }}
          className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-[11px] font-bold transition-all ${
            currentTab === 'home'
              ? 'text-rose-600 dark:text-rose-400 bg-rose-500/10'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Home className="w-5 h-5 mb-0.5" />
          <span>{t.navHome}</span>
        </button>

        {/* 2. ГРАФІК ТА ЖУРНАЛ (ОБ'ЄДНАНІ РАЗОМ) */}
        <button
          type="button"
          onClick={() => {
            soundManager.play('click', appSettings.soundEnabled);
            setCurrentTab('history');
          }}
          className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-[11px] font-bold transition-all ${
            currentTab === 'history' || currentTab === 'chart' || currentTab === 'journal'
              ? 'text-sky-600 dark:text-sky-400 bg-sky-500/10'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
          title={t.chartAndJournal}
        >
          <div className="flex items-center space-x-0.5 mb-0.5">
            <LineChart className="w-4 h-4" />
            <BookOpen className="w-3.5 h-3.5" />
          </div>
          <span className="truncate">{t.chartAndJournal}</span>
        </button>

        {/* 3. ЗАПИСАТИ ЗАМІР */}
        <button
          type="button"
          onClick={() => {
            soundManager.play('click', appSettings.soundEnabled);
            setCurrentTab('record');
          }}
          className={`flex flex-col items-center justify-center py-1 px-1 rounded-xl text-[11px] font-black transition-all ${
            currentTab === 'record'
              ? 'text-rose-700 dark:text-rose-300'
              : 'text-rose-600 hover:text-rose-700'
          }`}
        >
          <div className="w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center -mt-1 shadow-xs">
            <Plus className="w-4 h-4 stroke-[3]" />
          </div>
          <span className="mt-0.5">{t.navRecord}</span>
        </button>

        {/* 4. НАЛАШТУВАННЯ */}
        <button
          type="button"
          onClick={() => {
            soundManager.play('click', appSettings.soundEnabled);
            setCurrentTab('settings');
          }}
          className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-[11px] font-bold transition-all ${
            currentTab === 'settings'
              ? isDark
                ? 'text-white bg-slate-800'
                : 'text-slate-900 bg-slate-100'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Settings className="w-5 h-5 mb-0.5" />
          <span>{t.navSettings}</span>
        </button>
      </nav>

      {/* Модальні вікна */}
      <AddReadingModal
        isOpen={isAddReadingOpen}
        onClose={() => {
          setIsAddReadingOpen(false);
          setEditingReading(null);
        }}
        onSave={handleSaveReading}
        activeProfile={activeProfile}
        allProfiles={profiles}
        onSelectProfile={handleSelectProfile}
        medications={medications.filter((m) => m.profileId === activeProfile.id)}
        initialData={editingReading}
      />

      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        activeProfile={activeProfile}
        allProfiles={profiles}
        onSaveProfile={handleSaveProfile}
        onCreateNewProfile={handleCreateNewProfile}
        onSelectProfile={handleSelectProfile}
        onDeleteProfile={handleDeleteProfile}
      />

      <BackupRestoreModal
        isOpen={isBackupModalOpen}
        onClose={() => setIsBackupModalOpen(false)}
        profiles={profiles}
        activeProfileId={activeProfileId}
        readings={readings}
        medications={medications}
        onRestoreBackup={handleRestoreBackup}
      />

      <MedicationsManagerModal
        isOpen={isMedicationsModalOpen}
        onClose={() => setIsMedicationsModalOpen(false)}
        medications={medications}
        activeProfile={activeProfile}
        onSaveMedication={handleSaveMedication}
        onDeleteMedication={handleDeleteMedication}
      />

      <DoctorReportModal
        isOpen={isDoctorReportModalOpen}
        onClose={() => setIsDoctorReportModalOpen(false)}
        profile={activeProfile}
        readings={activeProfileReadings}
        medications={medications.filter((m) => m.profileId === activeProfile.id)}
      />

      <MeasuringGuideModal
        isOpen={isGuideModalOpen}
        onClose={() => setIsGuideModalOpen(false)}
      />

      <PressureAdviceModal
        isOpen={isAdviceModalOpen}
        onClose={() => setIsAdviceModalOpen(false)}
        latestReading={latestReading}
        profile={activeProfile}
        medications={medications}
        allReadings={activeProfileReadings}
        onOpenMedicationsModal={() => {
          setIsAdviceModalOpen(false);
          setIsMedicationsModalOpen(true);
        }}
        onSaveReading={handleSaveReading}
      />
    </div>
  );
}
