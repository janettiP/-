import React, { useState, useRef, useEffect } from 'react';
import {
  Heart,
  Plus,
  User,
  Settings,
  Sparkles,
  Sun,
  Moon,
  ChevronDown,
  Check,
  UserPlus,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import appIconImg from '../assets/images/app_icon_1788002358084.jpg';
import { AppSettings, Gender, UserProfile } from '../types';
import { getNormsForAge } from '../utils/bloodPressureUtils';
import { soundManager } from '../utils/soundUtils';
import { getTranslation } from '../utils/translations';

export type NavigationTab = 'home' | 'history' | 'chart' | 'journal' | 'record' | 'settings';

interface HeaderProps {
  currentTab: NavigationTab;
  onTabChange: (tab: NavigationTab) => void;
  activeProfile: UserProfile;
  allProfiles: UserProfile[];
  onSelectProfile: (id: string) => void;
  onCreateNewProfile?: (name: string, age: number, gender: Gender) => void;
  onOpenAddReading: () => void;
  onOpenProfileModal: () => void;
  onOpenBackupModal: () => void;
  onOpenMedicationsModal: () => void;
  onOpenDoctorReportModal: () => void;
  onOpenGuideModal: () => void;
  onOpenAdviceModal?: () => void;
  appSettings: AppSettings;
  onUpdateAppSettings: (newSettings: Partial<AppSettings>) => void;
}

export const getProfileAvatarEmoji = (profile: UserProfile): string => {
  const nameLower = profile.name.toLowerCase();
  if (
    nameLower.includes('чоловік') ||
    nameLower.includes('муж') ||
    nameLower.includes('папа') ||
    nameLower.includes('тато') ||
    nameLower.includes('батько')
  ) {
    return profile.age >= 65 ? '👴' : '👨';
  }
  if (
    nameLower.includes('дружина') ||
    nameLower.includes('жена') ||
    nameLower.includes('жінка') ||
    nameLower.includes('мама') ||
    nameLower.includes('мати')
  ) {
    return profile.age >= 65 ? '👵' : '👩';
  }
  if (
    nameLower.includes('дитина') ||
    nameLower.includes('ребенок') ||
    nameLower.includes('син') ||
    nameLower.includes('донька') ||
    nameLower.includes('дочка') ||
    profile.age < 18
  ) {
    return profile.gender === 'female' ? '👧' : '🧒';
  }
  if (nameLower.includes('бабуся') || nameLower.includes('бабушка')) return '👵';
  if (nameLower.includes('дідусь') || nameLower.includes('дедушка')) return '👴';

  if (profile.age >= 65) {
    return profile.gender === 'female' ? '👵' : '👴';
  }
  return profile.gender === 'female' ? '👩' : '👨';
};

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onTabChange,
  activeProfile,
  allProfiles,
  onSelectProfile,
  onCreateNewProfile,
  onOpenProfileModal,
  onOpenAdviceModal,
  appSettings,
  onUpdateAppSettings,
}) => {
  const isDark = appSettings.themeMode === 'dark';
  const t = getTranslation(appSettings.language);

  // Стан випадаючого списку людей (профілів)
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Стан швидкого модального вікна додавання нової людини
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [quickName, setQuickName] = useState(t.presetHusband);
  const [quickAge, setQuickAge] = useState(45);
  const [quickGender, setQuickGender] = useState<Gender>('male');

  // Закриття дропдауну при кліку ззовні
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleToggleTheme = () => {
    soundManager.play('toggle', appSettings.soundEnabled);
    onUpdateAppSettings({
      themeMode: isDark ? 'light' : 'dark',
    });
  };

  const handleApplyPreset = (namePreset: string, agePreset: number, genderPreset: Gender) => {
    soundManager.play('click', appSettings.soundEnabled);
    setQuickName(namePreset);
    setQuickAge(agePreset);
    setQuickGender(genderPreset);
  };

  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickName.trim()) return;

    if (onCreateNewProfile) {
      onCreateNewProfile(quickName.trim(), Number(quickAge) || 40, quickGender);
    }
    setIsQuickAddOpen(false);
    setIsProfileDropdownOpen(false);
  };

  const activeEmoji = getProfileAvatarEmoji(activeProfile);

  return (
    <header
      className={`sticky top-0 z-30 transition-colors duration-300 shadow-xs border-b backdrop-blur-xl ${
        isDark
          ? 'bg-slate-900/75 border-slate-800/80 text-slate-100'
          : 'bg-white/75 border-slate-200/70 text-slate-900'
      }`}
      id="app-header"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5">
        <div className="flex flex-col gap-2.5">
          
          {/* ВЕРХНІЙ РЯДОК: Логотип/назва ліворуч, Налаштування та Тема у правому кутку */}
          <div className="flex items-center justify-between">
            {/* Логотип та Назва додатку */}
            <div className="flex items-center space-x-2.5">
              <button
                type="button"
                onClick={() => {
                  soundManager.play('click', appSettings.soundEnabled);
                  onTabChange('home');
                }}
                className="w-10 h-10 rounded-xl overflow-hidden shadow-2xs hover:opacity-90 transition-all ring-1 ring-slate-200/80 dark:ring-white/10 shrink-0 bg-white cursor-pointer"
                title={t.navHome}
              >
                <img
                  src={appIconImg}
                  alt={t.appName}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </button>
              <div>
                <div className="flex items-center space-x-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.play('click', appSettings.soundEnabled);
                      onTabChange('home');
                    }}
                    className={`text-base sm:text-lg font-black tracking-tight hover:text-rose-600 transition-colors text-left leading-tight cursor-pointer ${
                      isDark ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {t.appName}
                  </button>
                  <span
                    className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full flex items-center ${
                      isDark ? 'bg-rose-500/15 border border-rose-500/30 text-rose-300' : 'bg-rose-500/10 border border-rose-500/20 text-rose-800'
                    }`}
                  >
                    <Heart className="w-2.5 h-2.5 mr-0.5 fill-rose-600 text-rose-600" />
                    {t.appBadge}
                  </span>
                </div>
                <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {t.appSubtitle}
                </p>
              </div>
            </div>

            {/* ПРАВИЙ ВЕРХНІЙ КУТ: Тема та Налаштування */}
            <div className="flex items-center space-x-1.5 shrink-0">
              {/* Перемикач теми */}
              <button
                type="button"
                onClick={handleToggleTheme}
                className="p-2 rounded-xl border border-slate-200/60 dark:border-white/10 transition-all flex items-center justify-center bg-white/60 dark:bg-white/5 hover:bg-white/90 dark:hover:bg-white/15 text-slate-700 dark:text-amber-300 backdrop-blur-xs cursor-pointer shadow-2xs"
                title={isDark ? t.themeLight : t.themeDark}
              >
                {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
              </button>

              {/* КНОПКА НАЛАШТУВАННЯ У ПРАВОМУ ВЕРХНЬОМУ КУТКУ */}
              <button
                type="button"
                id="btn-header-settings"
                onClick={() => {
                  soundManager.play('click', appSettings.soundEnabled);
                  onTabChange('settings');
                }}
                className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl border transition-all shadow-2xs backdrop-blur-xs cursor-pointer ${
                  currentTab === 'settings'
                    ? isDark
                      ? 'bg-white/20 text-white border-white/30 font-bold'
                      : 'bg-slate-900 text-white border-slate-900 font-bold'
                    : 'bg-white/60 dark:bg-white/5 border-slate-200/60 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-white/90 dark:hover:bg-white/15'
                }`}
                title={t.navSettings}
              >
                <Settings className="w-4 h-4" />
                <span className="text-xs font-bold hidden sm:inline">{t.navSettings}</span>
              </button>
            </div>
          </div>

          {/* НИЖНІЙ РЯДОК: Вибір людини ліворуч (під іконкою), та кнопка Записати/Порада праворуч */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {/* Ліворуч: Вибір людини (Чоловік, Дружина, Дитина...) та Плюсик */}
            <div className="flex items-center space-x-1.5 relative" ref={dropdownRef}>
              {/* 1. Кнопка "Людина / Вибрати профіль" */}
              <button
                type="button"
                id="btn-header-profile-select"
                onClick={() => {
                  soundManager.play('click', appSettings.soundEnabled);
                  setIsProfileDropdownOpen((prev) => !prev);
                }}
                className={`flex items-center space-x-2 px-3 py-1.5 rounded-xl border text-left transition-all shadow-2xs backdrop-blur-xs cursor-pointer ${
                  isProfileDropdownOpen
                    ? 'ring-2 ring-rose-500 border-rose-500 bg-white/90 dark:bg-white/10'
                    : 'bg-white/60 dark:bg-white/5 border-slate-200/60 dark:border-white/10 hover:bg-white/90 dark:hover:bg-white/15'
                }`}
                title={t.selectPerson}
              >
                <div className="w-7 h-7 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center text-base shrink-0">
                  {activeEmoji}
                </div>
                <div className="min-w-0 pr-1">
                  <div className="flex items-center space-x-1">
                    <span className={`text-xs font-black truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      {activeProfile.name}
                    </span>
                    <span className={`text-[10px] font-semibold px-1 rounded ${
                      isDark ? 'bg-slate-700/60 text-slate-300' : 'bg-slate-200/80 text-slate-700'
                    }`}>
                      {activeProfile.age} {t.yearsOld}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center font-medium">
                    {t.personNorm}: {activeProfile.targetSysMin}-{activeProfile.targetSysMax}/{activeProfile.targetDiaMin}-{activeProfile.targetDiaMax}
                  </span>
                </div>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 shrink-0 ${
                    isProfileDropdownOpen ? 'rotate-180 text-rose-500' : ''
                  }`}
                />
              </button>

              {/* 2. Кнопка "Плюсик" для швидкого створення іншої людини */}
              <button
                type="button"
                id="btn-header-add-person"
                onClick={() => {
                  soundManager.play('click', appSettings.soundEnabled);
                  setIsQuickAddOpen(true);
                  setIsProfileDropdownOpen(false);
                }}
                className="flex items-center justify-center px-2.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-xs shadow-xs transition-all shrink-0 cursor-pointer"
                title={t.addPerson}
              >
                <Plus className="w-4 h-4 stroke-[3] sm:mr-1" />
                <span className="hidden sm:inline">{t.addPerson}</span>
              </button>

              {/* ВИПАДАЮЧЕ МЕНЮ ВИБОРУ ЛЮДЕЙ (ПРОФІЛІВ) */}
              {isProfileDropdownOpen && (
                <div
                  className={`absolute left-0 top-full mt-2 w-72 sm:w-80 rounded-2xl shadow-2xl border z-50 overflow-hidden animate-fadeIn backdrop-blur-xl ${
                    isDark
                      ? 'bg-slate-900/90 border-slate-700/80 text-slate-100'
                      : 'bg-white/90 border-slate-200/90 text-slate-900'
                  }`}
                >
                  <div className="p-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-black flex items-center">
                        <User className="w-3.5 h-3.5 mr-1 text-rose-500" />
                        {t.selectPerson}
                      </span>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        {t.profilesDesc}
                      </p>
                    </div>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400">
                      {allProfiles.length}
                    </span>
                  </div>

                  {/* Список існуючих профілів */}
                  <div className="p-2 space-y-1 max-h-60 overflow-y-auto">
                    {allProfiles.map((p) => {
                      const isActive = p.id === activeProfile.id;
                      const emoji = getProfileAvatarEmoji(p);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            soundManager.play('click', appSettings.soundEnabled);
                            onSelectProfile(p.id);
                            setIsProfileDropdownOpen(false);
                          }}
                          className={`w-full flex items-center justify-between p-2 rounded-xl text-left transition-all ${
                            isActive
                              ? isDark
                                ? 'bg-rose-950/80 border border-rose-800 text-white'
                                : 'bg-rose-50 border border-rose-200 text-rose-950'
                              : isDark
                              ? 'hover:bg-slate-800 text-slate-200'
                              : 'hover:bg-slate-100 text-slate-800'
                          }`}
                        >
                          <div className="flex items-center space-x-2.5 min-w-0">
                            <span className="text-lg shrink-0">{emoji}</span>
                            <div className="min-w-0">
                              <p className="text-xs font-bold truncate">{p.name}</p>
                              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                                {p.age} {t.yearsOld} • {p.gender === 'male' ? t.genderMale : t.genderFemale} • {t.personNorm} {p.targetSysMin}-{p.targetSysMax}/{p.targetDiaMin}-{p.targetDiaMax}
                              </p>
                            </div>
                          </div>
                          {isActive && (
                            <Check className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 ml-2" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Нижні дії в меню вибору: Додати та Налаштувати */}
                  <div className="p-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.play('click', appSettings.soundEnabled);
                        setIsQuickAddOpen(true);
                        setIsProfileDropdownOpen(false);
                      }}
                      className="flex-1 flex items-center justify-center space-x-1 text-xs font-bold py-1.5 px-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{t.addPerson}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        soundManager.play('click', appSettings.soundEnabled);
                        onOpenProfileModal();
                        setIsProfileDropdownOpen(false);
                      }}
                      className="flex items-center space-x-1 text-xs font-semibold py-1.5 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                      title="Детальні норми та список"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>{t.personNorm}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Праворуч: Кнопки дій (Порада та Записати) */}
            <div className="flex items-center space-x-2 ml-auto">
              {/* Кнопка Порада щодо тиску */}
              {onOpenAdviceModal && (
                <button
                  type="button"
                  id="btn-nav-advice"
                  onClick={() => {
                    soundManager.play('click', appSettings.soundEnabled);
                    onOpenAdviceModal();
                  }}
                  className={`flex items-center text-xs font-bold px-3 py-2 rounded-xl border transition-colors shadow-2xs ${
                    isDark
                      ? 'bg-indigo-950/60 hover:bg-indigo-900/80 text-indigo-200 border-indigo-800'
                      : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border-indigo-200'
                  }`}
                  title="Порівняння показників тиску та рекомендації щодо ліків"
                >
                  <Sparkles className="w-4 h-4 mr-1 text-indigo-600 dark:text-indigo-400" />
                  <span>{t.navAdvice}</span>
                </button>
              )}

              {/* Кнопка швидкого запису вимірювання */}
              <button
                type="button"
                id="btn-nav-record-cta"
                onClick={() => {
                  soundManager.play('click', appSettings.soundEnabled);
                  onTabChange('record');
                }}
                className={`flex items-center text-xs font-black px-3.5 py-2 rounded-xl transition-all shadow-xs ${
                  currentTab === 'record'
                    ? 'bg-rose-700 text-white ring-2 ring-rose-400'
                    : 'bg-rose-600 hover:bg-rose-700 text-white'
                }`}
              >
                <Plus className="w-4 h-4 mr-1 stroke-[3]" />
                <span>{t.navRecord}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* МОДАЛЬНЕ ВІКНО ШВИДКОГО СТВОРЕННЯ ЛЮДИНИ (ЧОЛОВІК, ДРУЖИНА, ДИТИНА...) */}
      {isQuickAddOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div
            className={`rounded-2xl max-w-md w-full p-5 shadow-2xl border ${
              isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black">{t.addPerson}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.profilesDesc}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsQuickAddOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* ШВИДКІ ШАБЛОНИ (ЧОЛОВІК, ДРУЖИНА, ДИТИНА, МАМА, ТАТО, БАБУСЯ) */}
            <div className="my-4">
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">
                {t.selectPerson}:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {[
                  { label: `👨 ${t.presetHusband}`, name: t.presetHusband, age: 45, gender: 'male' as Gender },
                  { label: `👩 ${t.presetWife}`, name: t.presetWife, age: 42, gender: 'female' as Gender },
                  { label: `🧒 ${t.presetChild}`, name: t.presetChild, age: 12, gender: 'male' as Gender },
                  { label: `👵 ${t.presetMom}`, name: t.presetMom, age: 65, gender: 'female' as Gender },
                  { label: `👴 ${t.presetDad}`, name: t.presetDad, age: 68, gender: 'male' as Gender },
                  { label: `👵 ${t.presetGrandma}`, name: t.presetGrandma, age: 72, gender: 'female' as Gender },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleApplyPreset(item.name, item.age, item.gender)}
                    className={`text-xs font-bold p-2 rounded-xl border text-center transition-all ${
                      quickName === item.name
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs scale-[1.02]'
                        : isDark
                        ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* ФОРМА */}
            <form onSubmit={handleQuickAddSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {t.activePerson}:
                </label>
                <input
                  type="text"
                  value={quickName}
                  onChange={(e) => setQuickName(e.target.value)}
                  placeholder={t.presetHusband}
                  className={`w-full text-xs font-semibold px-3 py-2.5 rounded-xl border focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                    isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t.yearsOld}:
                  </label>
                  <input
                    type="number"
                    value={quickAge}
                    onChange={(e) => setQuickAge(Number(e.target.value))}
                    min="1"
                    max="120"
                    className={`w-full text-xs font-semibold px-3 py-2.5 rounded-xl border focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                      isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t.genderMale} / {t.genderFemale}:
                  </label>
                  <select
                    value={quickGender}
                    onChange={(e) => setQuickGender(e.target.value as Gender)}
                    className={`w-full text-xs font-semibold px-3 py-2.5 rounded-xl border focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                      isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  >
                    <option value="male">{t.genderMale}</option>
                    <option value="female">{t.genderFemale}</option>
                  </select>
                </div>
              </div>

              {/* Відображення автоматично розрахованої норми тиску */}
              {(() => {
                const norm = getNormsForAge(Number(quickAge) || 40, quickGender);
                return (
                  <div className={`p-2.5 rounded-xl text-xs border ${
                    isDark ? 'bg-slate-800/70 border-slate-700 text-slate-300' : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  }`}>
                    <span className="font-bold">{t.personNorm} ({quickAge} {t.yearsOld}): </span>
                    <span className="font-black text-emerald-600 dark:text-emerald-400">
                      {norm.sysMin}-{norm.sysMax} / {norm.diaMin}-{norm.diaMax} мм рт. ст.
                    </span>
                  </div>
                );
              })()}

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsQuickAddOpen(false)}
                  className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-colors ${
                    isDark ? 'border-slate-700 text-slate-400 hover:text-white' : 'border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {t.btnCancel}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-black rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white shadow-xs transition-all flex items-center space-x-1"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>{t.btnSave}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
};
