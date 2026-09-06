import { AppSettings, BackupData, BpReading, Medication, UserProfile } from '../types';
import {
  getInitialDemoMedications,
  getInitialDemoProfile,
  getInitialDemoReadings,
} from './bloodPressureUtils';

const STORAGE_KEYS = {
  PROFILES: 'bp_diary_profiles_v1',
  ACTIVE_PROFILE_ID: 'bp_diary_active_profile_id_v1',
  READINGS: 'bp_diary_readings_v1',
  MEDICATIONS: 'bp_diary_medications_v1',
  APP_SETTINGS: 'bp_diary_app_settings_v1',
};

export const DEFAULT_APP_SETTINGS: AppSettings = {
  themeMode: 'light',
  soundEnabled: true,
  backgroundTheme: 'blue',
  language: 'uk',
};

export function loadAppSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.APP_SETTINGS);
    if (!raw) return DEFAULT_APP_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      themeMode: parsed.themeMode === 'dark' ? 'dark' : 'light',
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      backgroundTheme: ['blue', 'orange', 'purple', 'emerald', 'ruby', 'white'].includes(parsed.backgroundTheme)
        ? parsed.backgroundTheme
        : 'blue',
      language: ['uk', 'en', 'ru'].includes(parsed.language) ? parsed.language : 'uk',
    };
  } catch {
    return DEFAULT_APP_SETTINGS;
  }
}

export function saveAppSettings(settings: AppSettings) {
  try {
    localStorage.setItem(STORAGE_KEYS.APP_SETTINGS, JSON.stringify(settings));
  } catch (err) {
    console.error('Помилка збереження налаштувань додатку:', err);
  }
}

/**
 * Ініціалізація та завантаження стану з LocalStorage
 */
export function loadAppData(): {
  profiles: UserProfile[];
  activeProfileId: string;
  readings: BpReading[];
  medications: Medication[];
} {
  try {
    const rawProfiles = localStorage.getItem(STORAGE_KEYS.PROFILES);
    const rawActiveId = localStorage.getItem(STORAGE_KEYS.ACTIVE_PROFILE_ID);
    const rawReadings = localStorage.getItem(STORAGE_KEYS.READINGS);
    const rawMeds = localStorage.getItem(STORAGE_KEYS.MEDICATIONS);

    let profiles: UserProfile[] = rawProfiles ? JSON.parse(rawProfiles) : [];
    let activeProfileId: string = rawActiveId || '';
    let readings: BpReading[] = rawReadings ? JSON.parse(rawReadings) : [];
    let medications: Medication[] = rawMeds ? JSON.parse(rawMeds) : [];

    // Якщо сховище порожнє, завантажуємо демонстраційний профіль
    if (profiles.length === 0) {
      const defaultProfile = getInitialDemoProfile();
      profiles = [defaultProfile];
      activeProfileId = defaultProfile.id;
      readings = getInitialDemoReadings(defaultProfile.id);
      medications = getInitialDemoMedications(defaultProfile.id);

      saveAppData({ profiles, activeProfileId, readings, medications });
    }

    if (!activeProfileId && profiles.length > 0) {
      activeProfileId = profiles[0].id;
    }

    return { profiles, activeProfileId, readings, medications };
  } catch (err) {
    console.error('Помилка читання LocalStorage, повернення значень за замовчуванням:', err);
    const defaultProfile = getInitialDemoProfile();
    return {
      profiles: [defaultProfile],
      activeProfileId: defaultProfile.id,
      readings: getInitialDemoReadings(defaultProfile.id),
      medications: getInitialDemoMedications(defaultProfile.id),
    };
  }
}

/**
 * Збереження стану в LocalStorage
 */
export function saveAppData(data: {
  profiles?: UserProfile[];
  activeProfileId?: string;
  readings?: BpReading[];
  medications?: Medication[];
}) {
  try {
    if (data.profiles) {
      localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(data.profiles));
    }
    if (data.activeProfileId !== undefined) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_PROFILE_ID, data.activeProfileId);
    }
    if (data.readings) {
      localStorage.setItem(STORAGE_KEYS.READINGS, JSON.stringify(data.readings));
    }
    if (data.medications) {
      localStorage.setItem(STORAGE_KEYS.MEDICATIONS, JSON.stringify(data.medications));
    }
  } catch (err) {
    console.error('Помилка запису в LocalStorage:', err);
  }
}

/**
 * Сформувати структуру резервної копії (Бекап)
 */
export function createBackupPayload(
  profiles: UserProfile[],
  activeProfileId: string,
  readings: BpReading[],
  medications: Medication[]
): BackupData {
  return {
    version: 1,
    appName: 'Щоденник тиску та профіль здоров\'я',
    exportedAt: new Date().toISOString(),
    activeProfileId,
    profiles,
    readings,
    medications,
  };
}

/**
 * Завантажити бекап у вигляді JSON-файлу
 */
export function downloadBackupFile(
  profiles: UserProfile[],
  activeProfileId: string,
  readings: BpReading[],
  medications: Medication[],
  profileName: string = 'Профіль'
) {
  const backup = createBackupPayload(profiles, activeProfileId, readings, medications);
  const jsonStr = JSON.stringify(backup, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const dateStr = new Date().toISOString().split('T')[0];
  const safeName = profileName.replace(/[^a-zA-Zа-яА-ЯіїєґІЇЄҐ0-9_-]/g, '_');
  const filename = `Бекап_Тиск_${safeName}_${dateStr}.json`;

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Парсинг та валідація файлу/тексту бекапу
 */
export function validateAndParseBackup(jsonString: string): {
  success: boolean;
  data?: BackupData;
  error?: string;
} {
  try {
    const parsed = JSON.parse(jsonString);

    if (!parsed || typeof parsed !== 'object') {
      return { success: false, error: 'Невірний формат: файл не є коректним JSON.' };
    }

    if (!Array.isArray(parsed.profiles) || !Array.isArray(parsed.readings)) {
      return {
        success: false,
        error: 'Файл бекапу пошкоджений або відсутній список профілів/записів тиску.',
      };
    }

    // Перевіряємо структуру профілів
    const validProfiles: UserProfile[] = parsed.profiles.map((p: any, idx: number) => ({
      id: p.id || `profile_imported_${Date.now()}_${idx}`,
      name: p.name || 'Імпортований профіль',
      age: Number(p.age) || 50,
      gender: p.gender === 'male' || p.gender === 'female' ? p.gender : 'other',
      heightCm: p.heightCm ? Number(p.heightCm) : undefined,
      weightKg: p.weightKg ? Number(p.weightKg) : undefined,
      targetSysMin: Number(p.targetSysMin) || 110,
      targetSysMax: Number(p.targetSysMax) || 135,
      targetDiaMin: Number(p.targetDiaMin) || 70,
      targetDiaMax: Number(p.targetDiaMax) || 85,
      diagnoses: Array.isArray(p.diagnoses) ? p.diagnoses : [],
      allergies: p.allergies || '',
      emergencyContact: p.emergencyContact || '',
      createdAt: p.createdAt || new Date().toISOString(),
      updatedAt: p.updatedAt || new Date().toISOString(),
    }));

    const validReadings: BpReading[] = parsed.readings
      .filter((r: any) => r && r.systolic && r.diastolic)
      .map((r: any, idx: number) => ({
        id: r.id || `reading_imp_${Date.now()}_${idx}`,
        profileId: r.profileId || (validProfiles[0] ? validProfiles[0].id : 'default'),
        timestamp: r.timestamp || new Date().toISOString(),
        systolic: Number(r.systolic),
        diastolic: Number(r.diastolic),
        pulse: Number(r.pulse) || 72,
        hand: r.hand === 'right' ? 'right' : 'left',
        takenMedication: Boolean(r.takenMedication),
        medicationsTaken: Array.isArray(r.medicationsTaken) ? r.medicationsTaken : [],
        symptoms: Array.isArray(r.symptoms) ? r.symptoms : [],
        mood: r.mood || 'normal',
        notes: r.notes || '',
        timeOfDay: r.timeOfDay || 'morning',
      }));

    const validMedications: Medication[] = Array.isArray(parsed.medications)
      ? parsed.medications.map((m: any, idx: number) => ({
          id: m.id || `med_imp_${Date.now()}_${idx}`,
          profileId: m.profileId || (validProfiles[0] ? validProfiles[0].id : 'default'),
          name: m.name || 'Препарат',
          dosage: m.dosage || '',
          frequency: m.frequency || '',
          timeOfDay: Array.isArray(m.timeOfDay) ? m.timeOfDay : ['morning'],
          purpose: m.purpose || '',
          active: m.active !== false,
          notes: m.notes || '',
        }))
      : [];

    const activeProfileId =
      parsed.activeProfileId && validProfiles.some((p) => p.id === parsed.activeProfileId)
        ? parsed.activeProfileId
        : validProfiles[0]?.id || '';

    return {
      success: true,
      data: {
        version: parsed.version || 1,
        appName: parsed.appName || 'Щоденник тиску',
        exportedAt: parsed.exportedAt || new Date().toISOString(),
        activeProfileId,
        profiles: validProfiles,
        readings: validReadings,
        medications: validMedications,
      },
    };
  } catch (e: any) {
    return { success: false, error: `Помилка при розборі файлу: ${e?.message || 'Невідома помилка'}` };
  }
}

/**
 * Експорт даних у CSV для Excel / Лікаря
 */
export function exportReadingsToCsv(
  readings: BpReading[],
  profile: UserProfile,
  medications: Medication[]
) {
  const headers = [
    'Дата і час',
    'Систолічний (Верхній)',
    'Діастолічний (Нижній)',
    'Пульс',
    'Статус/Категорія',
    'Рука',
    'Прийом ліків',
    'Симптоми / Самопочуття',
    'Нотатки',
  ];

  const rows = readings.map((r) => {
    const dt = new Date(r.timestamp);
    const dateStr = dt.toLocaleString('uk-UA');
    const medText = r.takenMedication ? 'Так (прийнято)' : 'Ні';
    const symText = r.symptoms.join(', ') || 'Немає скарг';
    const noteText = (r.notes || '').replace(/"/g, '""');

    let statusText = 'Норма';
    if (r.systolic >= 180 || r.diastolic >= 110) statusText = 'КРИЗ (Тривога!)';
    else if (r.systolic >= 160 || r.diastolic >= 100) statusText = 'Висока тривога (2-3 ст.)';
    else if (r.systolic >= 140 || r.diastolic >= 90) statusText = 'Підвищений (Таблетки)';
    else if (r.systolic >= 130 || r.diastolic >= 85) statusText = 'Високий нормальний';
    else if (r.systolic < 90 || r.diastolic < 60) statusText = 'Знижений';

    return [
      `"${dateStr}"`,
      r.systolic,
      r.diastolic,
      r.pulse,
      `"${statusText}"`,
      r.hand === 'left' ? 'Ліва' : 'Права',
      `"${medText}"`,
      `"${symText}"`,
      `"${noteText}"`,
    ].join(';');
  });

  const csvContent = '\uFEFF' + [headers.join(';'), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const dateStr = new Date().toISOString().split('T')[0];
  const safeName = profile.name.replace(/[^a-zA-Zа-яА-ЯіїєґІЇЄҐ0-9_-]/g, '_');
  const filename = `Щоденник_тиску_${safeName}_${dateStr}.csv`;

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
