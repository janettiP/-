export type Gender = 'male' | 'female' | 'other';

export type StatusColor = 'green' | 'yellow' | 'red' | 'blue';

export type BpCategory =
  | 'hypotension' // Пониженное (Синий)
  | 'optimal' // Оптимальное (Зеленый)
  | 'normal' // Нормальное (Зеленый)
  | 'high_normal' // Повышенное нормальное (Желтый - таблетки/внимание)
  | 'hypertension_1' // Гипертония 1 ст. (Желтый - принять таблетки)
  | 'hypertension_2' // Гипертония 2 ст. (Красный - к врачу)
  | 'crisis'; // Гипертонический криз (Красный - СРОЧНО ВРАЧ / СКОРАЯ)

export interface CategoryInfo {
  category: BpCategory;
  color: StatusColor;
  title: string;
  subtitle: string;
  badge: string;
  advice: string;
  actionRequired: string;
  iconName: string;
}

export interface UserProfile {
  id: string;
  name: string;
  age: number;
  gender: Gender;
  heightCm?: number;
  weightKg?: number;
  targetSysMin: number;
  targetSysMax: number;
  targetDiaMin: number;
  targetDiaMax: number;
  diagnoses?: string[];
  allergies?: string;
  emergencyContact?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Medication {
  id: string;
  profileId: string;
  name: string;
  dosage: string;
  frequency: string; // e.g. "Утром натощак", "2 раза в день"
  timeOfDay: ('morning' | 'day' | 'evening' | 'night')[];
  purpose?: string; // e.g. "От давления", "Для пульса"
  active: boolean;
  notes?: string;
}

export type TimeOfDay = 'morning' | 'day' | 'evening' | 'night';

export interface BpReading {
  id: string;
  profileId: string;
  timestamp: string; // ISO string
  systolic: number; // Верхнее (SYS)
  diastolic: number; // Нижнее (DIA)
  pulse: number; // Пульс (BPM)
  hand: 'left' | 'right';
  armPosition?: 'sitting' | 'lying' | 'standing';
  takenMedication: boolean;
  medicationsTaken?: string[]; // IDs or names of meds taken
  symptoms: string[];
  mood?: 'great' | 'normal' | 'stressed' | 'tired' | 'ill';
  notes?: string;
  timeOfDay: TimeOfDay;
}

export interface AgeNormRange {
  ageMin: number;
  ageMax: number;
  label: string;
  maleSys: [number, number];
  maleDia: [number, number];
  femaleSys: [number, number];
  femaleDia: [number, number];
  pulseRange: [number, number];
  description: string;
}

export interface BackupData {
  version: number;
  appName: string;
  exportedAt: string;
  activeProfileId: string;
  profiles: UserProfile[];
  readings: BpReading[];
  medications: Medication[];
}

export type ThemeMode = 'light' | 'dark';
export type BackgroundTheme = 'blue' | 'orange' | 'purple' | 'emerald' | 'ruby' | 'white';
export type AppLanguage = 'uk' | 'en' | 'ru';

export interface AppSettings {
  themeMode: ThemeMode;
  soundEnabled: boolean;
  backgroundTheme: BackgroundTheme;
  language: AppLanguage;
}
