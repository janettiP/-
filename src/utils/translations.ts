import { AppLanguage, BpCategory } from '../types';

export interface Translations {
  appName: string;
  appSubtitle: string;
  appBadge: string;
  privacyBadge: string;
  
  // Navigation
  navHome: string;
  navHistory: string;
  navChartJournal: string;
  chartAndJournal: string;
  chartAndJournalDesc: string;
  navRecord: string;
  navSettings: string;
  navAdvice: string;
  navAdviceDesc: string;
  tabChart: string;
  
  // Quick Bar & Header
  activePerson: string;
  selectPerson: string;
  addPerson: string;
  addPersonShort: string;
  personAge: string;
  personNorm: string;
  quickAddTitle: string;
  quickAddBtn: string;
  quickPresets: string;
  maleShort: string;
  femaleShort: string;
  yearsOld: string;
  genderMale: string;
  genderFemale: string;
  profilesTitle: string;
  profilesDesc: string;
  
  // Presets
  presetHusband: string;
  presetWife: string;
  presetChild: string;
  presetMom: string;
  presetDad: string;
  presetGrandma: string;
  presetGrandpa: string;
  presetSelf: string;

  // Measurement form
  systolicLabel: string;
  systolicShort: string;
  diastolicLabel: string;
  diastolicShort: string;
  pulseLabel: string;
  pulseShort: string;
  mmhg: string;
  bpm: string;
  handLabel: string;
  handLeft: string;
  handRight: string;
  timeOfDayLabel: string;
  timeMorning: string;
  timeDay: string;
  timeEvening: string;
  timeNight: string;
  positionLabel: string;
  posSitting: string;
  posLying: string;
  posStanding: string;
  medsTakenLabel: string;
  medsYes: string;
  medsNo: string;
  symptomsLabel: string;
  notesLabel: string;
  notesPlaceholder: string;
  saveReadingBtn: string;
  editReadingBtn: string;
  savingReading: string;
  readingSavedSuccess: string;
  readingDeletedSuccess: string;
  cancelBtn: string;
  deleteBtn: string;
  editBtn: string;
  closeBtn: string;
  applyBtn: string;
  btnSave: string;
  btnCancel: string;
  
  // Journal & Lists
  journalTitle: string;
  journalSubtitle: string;
  tabByDays: string;
  tabByWeeks: string;
  tabAllReadings: string;
  daysSummary: string;
  weeksSummary: string;
  totalDaysCount: string;
  totalWeeksCount: string;
  readingsCount: string;
  medsTakenShort: string;
  morningAvg: string;
  eveningAvg: string;
  rangeMinMax: string;
  filterPeriod: string;
  filterStatus: string;
  filterTime: string;
  filterAllTime: string;
  filterAllStatuses: string;
  filterAllTimes: string;
  foundRecords: string;
  resetFilters: string;
  nothingFound: string;
  deleteConfirm: string;
  
  // Symptoms
  symptomHeadache: string;
  symptomDizziness: string;
  symptomNausea: string;
  symptomTinnitus: string;
  symptomHeartPain: string;
  symptomWeakness: string;
  symptomShortnessBreath: string;
  symptomAnxiety: string;
  symptomVisualFlashing: string;
  symptomGoodHealth: string;

  // Categories
  catHypotension: string;
  catOptimal: string;
  catNormal: string;
  catHighNormal: string;
  catHypertension1: string;
  catHypertension2: string;
  catCrisis: string;

  catHypotensionDesc: string;
  catOptimalDesc: string;
  catNormalDesc: string;
  catHighNormalDesc: string;
  catHypertension1Desc: string;
  catHypertension2Desc: string;
  catCrisisDesc: string;

  // Settings
  settingsTitle: string;
  settingsSubtitle: string;
  tabLanguage: string;
  tabLanguageDesc: string;
  tabAppearance: string;
  tabProfiles: string;
  tabMedications: string;
  tabDoctorReport: string;
  tabBackup: string;
  tabGuide: string;
  
  // Language section
  languageSectionTitle: string;
  languageSectionDesc: string;
  langUk: string;
  langUkDesc: string;
  langEn: string;
  langEnDesc: string;
  langRu: string;
  langRuDesc: string;

  // Theme section
  themeSectionTitle: string;
  themeLight: string;
  themeLightDesc: string;
  themeDark: string;
  themeDarkDesc: string;
  
  // Sound section
  soundSectionTitle: string;
  soundEnabled: string;
  soundDisabled: string;
  soundDesc: string;
  soundTestBtn: string;
  soundToggleOn: string;
  soundToggleOff: string;

  // Palettes
  palettesTitle: string;
  paletteBlue: string;
  paletteBlueDesc: string;
  paletteOrange: string;
  paletteOrangeDesc: string;
  paletteEmerald: string;
  paletteEmeraldDesc: string;
  paletteRuby: string;
  paletteRubyDesc: string;
  palettePurple: string;
  palettePurpleDesc: string;
  paletteWhite: string;
  paletteWhiteDesc: string;

  // Stats & Journal
  statsOverviewTitle: string;
  totalReadings: string;
  averageBp: string;
  averagePulse: string;
  normalShare: string;
  minMaxBp: string;
  lastReading: string;
  noReadingsYet: string;
  noReadings: string;
  addFirstReading: string;
  filterAll: string;
  filterToday: string;
  filter7Days: string;
  filter30Days: string;
  filter90Days: string;
  searchPlaceholder: string;
  exportPdf: string;
  printReport: string;
  
  // Chart & Trends
  trendRising: string;
  trendFalling: string;
  trendStable: string;
  byDays: string;
  byWeeks: string;
  byPoints: string;
  period7d: string;
  period14d: string;
  period30d: string;
  periodAll: string;
  ageNorms: string;
  zoneNormal: string;
  zonePrehypertension: string;
  zoneHypertension: string;
  zoneHypotension: string;
  avgPulse: string;
  avgBp: string;
  morningVsEvening: string;
  morning: string;
  evening: string;
  filterLevel: string;
  maxBp: string;
  minBp: string;

  // Doctor advice
  adviceTitle: string;
  adviceSubtitle: string;
  adviceNormComparison: string;
  adviceMedicationRecommendation: string;
  adviceDisclaimer: string;
  emergencyAlert: string;
  callDoctorNow: string;
  adviceHeroTitle: string;
  adviceHeroTag: string;
  adviceHeroDesc: string;
  adviceHeroBtn: string;
}

export const translations: Record<AppLanguage, Translations> = {
  uk: {
    appName: 'Щоденник тиску',
    appSubtitle: 'Самоконтроль артеріального тиску та пульсу',
    appBadge: 'Медичний контроль v2.5',
    privacyBadge: 'Конфіденційність: дані зберігаються локально на вашому пристрої',
    
    navHome: 'Головна',
    navHistory: 'Графік + Журнал',
    navChartJournal: 'Графік + Журнал',
    chartAndJournal: 'Графік та Журнал вимірювань',
    chartAndJournalDesc: 'Комплексна візуалізація динаміки тиску, аналітика та повний журнал замірів',
    navRecord: 'Записати',
    navSettings: 'Налаштування',
    navAdvice: 'Порада',
    navAdviceDesc: 'Аналіз показників тиску та рекомендації щодо ліків',
    tabChart: 'Графік динаміки',
    
    activePerson: 'Активна людина',
    selectPerson: 'Вибрати людину',
    addPerson: 'Додати людину',
    addPersonShort: '+ Людина',
    personAge: 'вік',
    personNorm: 'норма',
    quickAddTitle: 'Швидкий запис тиску',
    quickAddBtn: 'Записати',
    quickPresets: 'Швидкі шаблони',
    maleShort: 'Чол.',
    femaleShort: 'Жін.',
    yearsOld: 'р.',
    genderMale: 'Чоловіча',
    genderFemale: 'Жіноча',
    profilesTitle: 'Профілі сім’ї',
    profilesDesc: 'Керуйте персональними нормами для кожного члена сім’ї',
    
    presetHusband: 'Чоловік',
    presetWife: 'Дружина',
    presetChild: 'Дитина',
    presetMom: 'Мама',
    presetDad: 'Тато',
    presetGrandma: 'Бабуся',
    presetGrandpa: 'Дідусь',
    presetSelf: 'Я',

    systolicLabel: 'Верхній (Систолічний)',
    systolicShort: 'SYS (Верхній)',
    diastolicLabel: 'Нижній (Діастолічний)',
    diastolicShort: 'DIA (Нижній)',
    pulseLabel: 'Пульс (Ударів/хв)',
    pulseShort: 'PULSE (Пульс)',
    mmhg: 'мм рт. ст.',
    bpm: 'уд/хв',
    handLabel: 'Рука вимірювання',
    handLeft: 'Ліва рука',
    handRight: 'Права рука',
    timeOfDayLabel: 'Час доби',
    timeMorning: 'Ранок',
    timeDay: 'День',
    timeEvening: 'Вечір',
    timeNight: 'Ніч',
    positionLabel: 'Положення тіла',
    posSitting: 'Сидячи',
    posLying: 'Лежачи',
    posStanding: 'Стоячи',
    medsTakenLabel: 'Прийом ліків',
    medsYes: 'Ліки прийнято',
    medsNo: 'Без ліків',
    symptomsLabel: 'Симптоми та самопочуття',
    notesLabel: 'Коментар / Примітки',
    notesPlaceholder: 'Наприклад: після прогулянки, кава, стрес...',
    saveReadingBtn: 'Зберегти вимірювання',
    editReadingBtn: 'Оновити вимірювання',
    savingReading: 'Збереження...',
    readingSavedSuccess: 'Вимірювання успішно збережено!',
    readingDeletedSuccess: 'Вимірювання видалено',
    cancelBtn: 'Скасувати',
    deleteBtn: 'Видалити',
    editBtn: 'Редагувати',
    closeBtn: 'Закрити',
    applyBtn: 'Застосувати',
    btnSave: 'Зберегти',
    btnCancel: 'Скасувати',
    
    journalTitle: 'Журнал самоконтролю тиску',
    journalSubtitle: 'Всі вимірювання, історія та середні значення за днями й тижнями',
    tabByDays: 'За днями',
    tabByWeeks: 'За тижнями',
    tabAllReadings: 'Всі вимірювання',
    daysSummary: 'Групування за днями з ранковими та вечірніми середніми',
    weeksSummary: 'Групування за тижнями з динамікою та відсотком норми',
    totalDaysCount: 'Всього днів',
    totalWeeksCount: 'Всього тижнів',
    readingsCount: 'Вимірювань',
    medsTakenShort: 'Ліки',
    morningAvg: 'Ранок',
    eveningAvg: 'Вечір',
    rangeMinMax: 'Макс / Мін',
    filterPeriod: 'Період',
    filterStatus: 'Статус тиску',
    filterTime: 'Час доби',
    filterAllTime: 'Весь час',
    filterAllStatuses: 'Всі статуси',
    filterAllTimes: 'Весь день',
    foundRecords: 'Знайдено записів',
    resetFilters: 'Скинути фільтри',
    nothingFound: 'Записів не знайдено за вибраними фільтрами',
    deleteConfirm: 'Ви впевнені, що хочете видалити цей замір?',
    
    symptomHeadache: 'Головний біль',
    symptomDizziness: 'Запаморочення',
    symptomNausea: 'Нудота',
    symptomTinnitus: 'Шум у вухах',
    symptomHeartPain: 'Біль у серці / грудях',
    symptomWeakness: 'Слабкість / втома',
    symptomShortnessBreath: 'Задишка',
    symptomAnxiety: 'Тривожність / стрес',
    symptomVisualFlashing: 'Мушки перед очима',
    symptomGoodHealth: 'Чудове самопочуття',

    catHypotension: 'Гіпотонія',
    catOptimal: 'Оптимальний',
    catNormal: 'Нормальний',
    catHighNormal: 'Високий нормальний',
    catHypertension1: 'Гіпертонія 1 ст.',
    catHypertension2: 'Гіпертонія 2 ст.',
    catCrisis: 'Гіпертонічний криз',

    catHypotensionDesc: 'Знижений артеріальний тиск (нижче 100/60). Рекомендовано пити воду та відпочити.',
    catOptimalDesc: 'Ідеальний фізіологічний тиск (нижче 120/80).',
    catNormalDesc: 'Гарний здоровий тиск (120-129 / 80-84).',
    catHighNormalDesc: 'Попереджувальний стан (130-139 / 85-89). Зверніть увагу на режим та відпочинок.',
    catHypertension1Desc: 'Легка гіпертензія (140-159 / 90-99). Потрібен регулярний моніторинг.',
    catHypertension2Desc: 'Помірна/висока гіпертензія (160-179 / 100-109). Рекомендовано прийняти призначені ліки.',
    catCrisisDesc: 'Критично високий тиск (≥180 або ≥110). Негайно прийміть призначені ліки або зверніться до лікаря!',

    settingsTitle: 'Налаштування щоденника',
    settingsSubtitle: 'Мова, персоналізація інтерфейсу, звуковий супровід та яскраві кольорові теми',
    tabLanguage: 'Мова додатку',
    tabLanguageDesc: 'Вибір мови інтерфейсу: Українська, English, Русский',
    tabAppearance: 'Тема, колір та звук',
    tabProfiles: 'Профілі родини',
    tabMedications: 'Мої ліки',
    tabDoctorReport: 'Звіт для лікаря',
    tabBackup: 'Резервна копія',
    tabGuide: 'Інструкція вимірювання',
    
    languageSectionTitle: '1. Мова додатку / Application Language:',
    languageSectionDesc: 'Виберіть бажану мову інтерфейсу (Українська, English, Русский)',
    langUk: 'Українська',
    langUkDesc: 'Повний україномовний інтерфейс, медичні терміни та поради',
    langEn: 'English',
    langEnDesc: 'Full English interface, standard medical guidance and metrics',
    langRu: 'Русский',
    langRuDesc: 'Полный русскоязычный интерфейс и рекомендации',

    themeSectionTitle: '2. Світла або Темна тема оформлення:',
    themeLight: 'Світла тема',
    themeLightDesc: 'Чистий денний інтерфейс з високою контрастністю',
    themeDark: 'Темна тема',
    themeDarkDesc: 'Комфортний нічний режим, що зберігає зір та заряд',
    
    soundSectionTitle: '3. Звуковий супровід та кліки:',
    soundEnabled: 'Звук увімкнено',
    soundDisabled: 'Звук вимкнено',
    soundDesc: 'Приємні звукові сигнали при збереженні заміру, перемиканні вкладок та попередженнях',
    soundTestBtn: 'Перевірити звук',
    soundToggleOn: 'Увімкнути звук',
    soundToggleOff: 'Вимкнути звук',

    palettesTitle: '4. Яскраві кольорові палітри фону:',
    paletteBlue: 'Яскравий Синій / Лазур',
    paletteBlueDesc: 'Медичний лазурний сапфір, насичений чистий колір',
    paletteOrange: 'Яскравий Оранжевий / Янтар',
    paletteOrangeDesc: 'Соковитий теплий янтарний, сонячний та енергійний тон',
    paletteEmerald: 'Яскравий Смарагдовий / Зелений',
    paletteEmeraldDesc: 'Свіжий зелений тон спокою, відновлення та пульсу',
    paletteRuby: 'Яскравий Рубіновий / Рожевий',
    paletteRubyDesc: 'Яскравий рубіново-рожевий акцент кардіології',
    palettePurple: 'Яскравий Фіолетовий / Аметист',
    palettePurpleDesc: 'Насичений фіолетовий, шляхетний та виразний градієнт',
    paletteWhite: 'Класичний Світлий / Нейтральний',
    paletteWhiteDesc: 'Чистий стриманий мінімалізм без кольорового градієнта',

    statsOverviewTitle: 'Зведення показників здоров\'я',
    totalReadings: 'Всього вимірювань',
    averageBp: 'Середній тиск',
    averagePulse: 'Середній пульс',
    normalShare: 'В нормі',
    minMaxBp: 'Мін / Макс тиск',
    lastReading: 'Останній замір',
    noReadingsYet: 'Ще немає збережених вимірювань',
    noReadings: 'Немає вимірювань',
    addFirstReading: 'Зробіть перший замір за допомогою тонометра',
    filterAll: 'Всі вимірювання',
    filterToday: 'Сьогодні',
    filter7Days: '7 днів',
    filter30Days: '30 днів',
    filter90Days: '90 днів',
    searchPlaceholder: 'Пошук за симптомами, ліками, датою...',
    exportPdf: 'Експорт для лікаря (PDF)',
    printReport: 'Друкувати звіт',
    
    trendRising: 'Тенденція до підвищення',
    trendFalling: 'Тенденція до зниження',
    trendStable: 'Показники стабільні',
    byDays: 'За днями',
    byWeeks: 'За тижнями',
    byPoints: 'Усі заміри',
    period7d: '7 днів',
    period14d: '14 днів',
    period30d: '30 днів',
    periodAll: 'Весь час',
    ageNorms: 'Вікова норма',
    zoneNormal: 'Норма',
    zonePrehypertension: 'Підвищений',
    zoneHypertension: 'Гіпертонія',
    zoneHypotension: 'Гіпотонія',
    avgPulse: 'Сер. пульс',
    avgBp: 'Сер. тиск',
    morningVsEvening: 'Ранок проти вечора',
    morning: 'Ранок',
    evening: 'Вечір',
    filterLevel: 'Рівень тиску',
    maxBp: 'Макс. замір',
    minBp: 'Мін. замір',

    adviceTitle: 'Медична порада та рекомендації',
    adviceSubtitle: 'Аналіз показників відповідно до вікових норм та рекомендацій кардіолога',
    adviceNormComparison: 'Порівняння з віковою нормою',
    adviceMedicationRecommendation: 'Рекомендації щодо ліків',
    adviceDisclaimer: 'Увага: додаток не замінює консультацію лікаря. При гострому погіршенні стану негайно зверніться до швидкої допомоги (103).',
    emergencyAlert: 'УВАГА: Критичні показники тиску!',
    callDoctorNow: 'Терміново зверніться до лікаря або викличте швидку!',
    adviceHeroTitle: 'Аналіз тиску та Порада щодо ліків',
    adviceHeroTag: 'Персонально',
    adviceHeroDesc: 'Автоматичний розрахунок за віковими нормами, оцінка ризиків та список ліків',
    adviceHeroBtn: 'Отримати пораду лікаря',
  },

  en: {
    appName: 'Blood Pressure Diary',
    appSubtitle: 'Blood pressure & pulse self-monitoring',
    appBadge: 'Medical Care v2.5',
    privacyBadge: 'Privacy: all medical data is stored locally on your device',

    navHome: 'Home',
    navHistory: 'Chart + Journal',
    navChartJournal: 'Chart + Journal',
    chartAndJournal: 'Pressure Chart & Control Journal',
    chartAndJournalDesc: 'Comprehensive visualization of blood pressure dynamics, analytics, and full journal',
    navRecord: 'Record',
    navSettings: 'Settings',
    navAdvice: 'Advice',
    navAdviceDesc: 'Pressure analysis & medication recommendations',
    tabChart: 'Dynamics Chart',

    activePerson: 'Active Person',
    selectPerson: 'Select Person',
    addPerson: 'Add Person',
    addPersonShort: '+ Person',
    personAge: 'age',
    personNorm: 'norm',
    quickAddTitle: 'Quick Blood Pressure Entry',
    quickAddBtn: 'Record',
    quickPresets: 'Quick Presets',
    maleShort: 'Male',
    femaleShort: 'Fem.',
    yearsOld: 'yo',
    genderMale: 'Male',
    genderFemale: 'Female',
    profilesTitle: 'Family Profiles',
    profilesDesc: 'Manage personal pressure norms for each family member',

    presetHusband: 'Husband',
    presetWife: 'Wife',
    presetChild: 'Child',
    presetMom: 'Mother',
    presetDad: 'Father',
    presetGrandma: 'Grandmother',
    presetGrandpa: 'Grandfather',
    presetSelf: 'Self',

    systolicLabel: 'Systolic (Upper)',
    systolicShort: 'SYS (Upper)',
    diastolicLabel: 'Diastolic (Lower)',
    diastolicShort: 'DIA (Lower)',
    pulseLabel: 'Pulse (BPM)',
    pulseShort: 'PULSE (Heart rate)',
    mmhg: 'mmHg',
    bpm: 'bpm',
    handLabel: 'Arm of measurement',
    handLeft: 'Left arm',
    handRight: 'Right arm',
    timeOfDayLabel: 'Time of Day',
    timeMorning: 'Morning',
    timeDay: 'Afternoon',
    timeEvening: 'Evening',
    timeNight: 'Night',
    positionLabel: 'Body position',
    posSitting: 'Sitting',
    posLying: 'Lying down',
    posStanding: 'Standing',
    medsTakenLabel: 'Medications taken',
    medsYes: 'Meds taken',
    medsNo: 'No meds',
    symptomsLabel: 'Symptoms & wellbeing',
    notesLabel: 'Notes / Comments',
    notesPlaceholder: 'E.g., after physical activity, coffee, stress...',
    saveReadingBtn: 'Save Reading',
    editReadingBtn: 'Update Reading',
    savingReading: 'Saving...',
    readingSavedSuccess: 'Blood pressure reading saved!',
    readingDeletedSuccess: 'Reading deleted',
    cancelBtn: 'Cancel',
    deleteBtn: 'Delete',
    editBtn: 'Edit',
    closeBtn: 'Close',
    applyBtn: 'Apply',
    btnSave: 'Save',
    btnCancel: 'Cancel',

    journalTitle: 'Blood Pressure Self-Monitoring Journal',
    journalSubtitle: 'All readings, history, and average stats grouped by days and weeks',
    tabByDays: 'By Days',
    tabByWeeks: 'By Weeks',
    tabAllReadings: 'All Readings',
    daysSummary: 'Daily groupings with morning and evening average indicators',
    weeksSummary: 'Weekly groupings with progress trends and normal range %',
    totalDaysCount: 'Total Days',
    totalWeeksCount: 'Total Weeks',
    readingsCount: 'Readings',
    medsTakenShort: 'Meds',
    morningAvg: 'Morning',
    eveningAvg: 'Evening',
    rangeMinMax: 'Max / Min',
    filterPeriod: 'Period',
    filterStatus: 'Pressure Status',
    filterTime: 'Time of Day',
    filterAllTime: 'All Time',
    filterAllStatuses: 'All Statuses',
    filterAllTimes: 'All Times',
    foundRecords: 'Records found',
    resetFilters: 'Reset filters',
    nothingFound: 'No records matching the selected filters',
    deleteConfirm: 'Are you sure you want to delete this reading?',

    symptomHeadache: 'Headache',
    symptomDizziness: 'Dizziness',
    symptomNausea: 'Nausea',
    symptomTinnitus: 'Tinnitus (ringing in ears)',
    symptomHeartPain: 'Chest / Heart pain',
    symptomWeakness: 'Weakness / Fatigue',
    symptomShortnessBreath: 'Shortness of breath',
    symptomAnxiety: 'Anxiety / Stress',
    symptomVisualFlashing: 'Flashing spots in eyes',
    symptomGoodHealth: 'Feeling great',

    catHypotension: 'Hypotension',
    catOptimal: 'Optimal',
    catNormal: 'Normal',
    catHighNormal: 'High Normal',
    catHypertension1: 'Stage 1 Hypertension',
    catHypertension2: 'Stage 2 Hypertension',
    catCrisis: 'Hypertensive Crisis',

    catHypotensionDesc: 'Low blood pressure (<100/60 mmHg). Drink water and rest.',
    catOptimalDesc: 'Optimal physiological blood pressure (<120/80 mmHg).',
    catNormalDesc: 'Good healthy blood pressure (120-129 / 80-84 mmHg).',
    catHighNormalDesc: 'Pre-hypertension (130-139 / 85-89 mmHg). Pay attention to lifestyle.',
    catHypertension1Desc: 'Mild hypertension (140-159 / 90-99 mmHg). Regular tracking recommended.',
    catHypertension2Desc: 'Moderate/Severe hypertension (160-179 / 100-109 mmHg). Take prescribed medications.',
    catCrisisDesc: 'Dangerously high blood pressure (≥180 or ≥110 mmHg). Seek medical care immediately!',

    settingsTitle: 'App Settings',
    settingsSubtitle: 'Language, themes, audio feedback, and vibrant color palettes',
    tabLanguage: 'Language',
    tabLanguageDesc: 'Choose interface language: Ukrainian, English, Russian',
    tabAppearance: 'Theme, Color & Sound',
    tabProfiles: 'Family profiles',
    tabMedications: 'My medications',
    tabDoctorReport: 'Doctor report',
    tabBackup: 'Backup & restore',
    tabGuide: 'Measurement guide',

    languageSectionTitle: '1. Application Language / Мова:',
    languageSectionDesc: 'Select your preferred interface language (English, Ukrainian, Russian)',
    langUk: 'Українська',
    langUkDesc: 'Full Ukrainian interface with cardiology norms',
    langEn: 'English',
    langEnDesc: 'Full English interface, standard medical guidance and metrics',
    langRu: 'Русский',
    langRuDesc: 'Полный русскоязычный интерфейс и рекомендации',

    themeSectionTitle: '2. Light or Dark Theme:',
    themeLight: 'Light Theme',
    themeLightDesc: 'Clean daytime interface with clear contrast',
    themeDark: 'Dark Theme',
    themeDarkDesc: 'Comfortable night mode that saves eye strain and battery',

    soundSectionTitle: '3. Sound Feedback:',
    soundEnabled: 'Sound Enabled',
    soundDisabled: 'Sound Muted',
    soundDesc: 'Audible feedback for saving entries, switching views, and alerts',
    soundTestBtn: 'Test Sound',
    soundToggleOn: 'Turn Sound On',
    soundToggleOff: 'Turn Sound Off',

    palettesTitle: '4. Vivid Background Color Palettes:',
    paletteBlue: 'Vivid Sapphire / Blue',
    paletteBlueDesc: 'Medical azure sapphire with high saturation',
    paletteOrange: 'Vivid Amber / Orange',
    paletteOrangeDesc: 'Warm solar amber tone, energetic and clear',
    paletteEmerald: 'Vivid Emerald / Green',
    paletteEmeraldDesc: 'Fresh emerald tone of recovery, calmness and pulse',
    paletteRuby: 'Vivid Ruby / Pink',
    paletteRubyDesc: 'Bright ruby-pink accent for cardiology',
    palettePurple: 'Vivid Purple / Amethyst',
    palettePurpleDesc: 'Deep amethyst gradient, noble and distinctive',
    paletteWhite: 'Classic Light / Neutral',
    paletteWhiteDesc: 'Crisp minimal white background with no heavy gradient',

    statsOverviewTitle: 'Health Metrics Overview',
    totalReadings: 'Total Readings',
    averageBp: 'Average BP',
    averagePulse: 'Average Pulse',
    normalShare: 'In Normal Range',
    minMaxBp: 'Min / Max BP',
    lastReading: 'Latest Reading',
    noReadingsYet: 'No readings recorded yet',
    noReadings: 'No readings',
    addFirstReading: 'Take your first reading using a cuff monitor',
    filterAll: 'All Readings',
    filterToday: 'Today',
    filter7Days: '7 Days',
    filter30Days: '30 Days',
    filter90Days: '90 Days',
    searchPlaceholder: 'Search symptoms, medications, dates...',
    exportPdf: 'Doctor Report (PDF)',
    printReport: 'Print Report',

    trendRising: 'Trending Upward',
    trendFalling: 'Trending Downward',
    trendStable: 'Stable Blood Pressure',
    byDays: 'By Days',
    byWeeks: 'By Weeks',
    byPoints: 'All Points',
    period7d: '7 Days',
    period14d: '14 Days',
    period30d: '30 Days',
    periodAll: 'All Time',
    ageNorms: 'Age Norm',
    zoneNormal: 'Normal',
    zonePrehypertension: 'Elevated',
    zoneHypertension: 'Hypertension',
    zoneHypotension: 'Hypotension',
    avgPulse: 'Avg. Pulse',
    avgBp: 'Avg. BP',
    morningVsEvening: 'Morning vs Evening',
    morning: 'Morning',
    evening: 'Evening',
    filterLevel: 'Pressure Level',
    maxBp: 'Max Reading',
    minBp: 'Min Reading',

    adviceTitle: 'Medical Advice & Guidelines',
    adviceSubtitle: 'Personalized evaluation against age-specific cardiology guidelines',
    adviceNormComparison: 'Comparison to Age Norm',
    adviceMedicationRecommendation: 'Medication Guidance',
    adviceDisclaimer: 'Notice: This app does not replace emergency medical care. Seek immediate medical attention if unwell.',
    emergencyAlert: 'WARNING: Critical blood pressure readings!',
    callDoctorNow: 'Consult your doctor or call emergency services immediately!',
    adviceHeroTitle: 'Blood Pressure Analysis & Medication Guidance',
    adviceHeroTag: 'Personalized',
    adviceHeroDesc: 'Automated age-norm calculations, risk evaluation, and medication guidance',
    adviceHeroBtn: 'Get Doctor Guidance',
  },

  ru: {
    appName: 'Дневник давления',
    appSubtitle: 'Самоконтроль артериального давления и пульса',
    appBadge: 'Медицинский контроль v2.5',
    privacyBadge: 'Конфиденциальность: все данные хранятся локально на вашем устройстве',

    navHome: 'Главная',
    navHistory: 'График + Журнал',
    navChartJournal: 'График + Журнал',
    chartAndJournal: 'График и Журнал измерений',
    chartAndJournalDesc: 'Комплексная визуализация динамики давления, аналитика и полный журнал замеров',
    navRecord: 'Записать',
    navSettings: 'Настройки',
    navAdvice: 'Совет',
    navAdviceDesc: 'Сравнение показателей давления и рекомендации по лекарствам',
    tabChart: 'График динамики',

    activePerson: 'Активный человек',
    selectPerson: 'Выбрать человека',
    addPerson: 'Добавить человека',
    addPersonShort: '+ Человек',
    personAge: 'возраст',
    personNorm: 'норма',
    quickAddTitle: 'Быстрая запись давления',
    quickAddBtn: 'Записать',
    quickPresets: 'Быстрые шаблоны',
    maleShort: 'Муж.',
    femaleShort: 'Жен.',
    yearsOld: 'лет',
    genderMale: 'Мужской',
    genderFemale: 'Женский',
    profilesTitle: 'Профили семьи',
    profilesDesc: 'Управляйте персональными нормами для каждого члена семьи',

    presetHusband: 'Муж',
    presetWife: 'Жена',
    presetChild: 'Ребенок',
    presetMom: 'Мама',
    presetDad: 'Папа',
    presetGrandma: 'Бабушка',
    presetGrandpa: 'Дедушка',
    presetSelf: 'Я',

    systolicLabel: 'Верхнее (Систолическое)',
    systolicShort: 'SYS (Верхнее)',
    diastolicLabel: 'Нижнее (Диастолическое)',
    diastolicShort: 'DIA (Нижнее)',
    pulseLabel: 'Пульс (Ударов/мин)',
    pulseShort: 'PULSE (Пульс)',
    mmhg: 'мм рт. ст.',
    bpm: 'уд/мин',
    handLabel: 'Рука измерения',
    handLeft: 'Левая рука',
    handRight: 'Правая рука',
    timeOfDayLabel: 'Время суток',
    timeMorning: 'Утро',
    timeDay: 'День',
    timeEvening: 'Вечер',
    timeNight: 'Ночь',
    positionLabel: 'Положение тела',
    posSitting: 'Сидя',
    posLying: 'Лежа',
    posStanding: 'Стоя',
    medsTakenLabel: 'Прием лекарств',
    medsYes: 'Лекарства приняты',
    medsNo: 'Без лекарств',
    symptomsLabel: 'Симптомы и самочувствие',
    notesLabel: 'Комментарий / Заметки',
    notesPlaceholder: 'Например: после прогулки, кофе, стресс...',
    saveReadingBtn: 'Сохранить измерение',
    editReadingBtn: 'Обновить измерение',
    savingReading: 'Сохранение...',
    readingSavedSuccess: 'Измерение успешно сохранено!',
    readingDeletedSuccess: 'Измерение удалено',
    cancelBtn: 'Отмена',
    deleteBtn: 'Удалить',
    editBtn: 'Редактировать',
    closeBtn: 'Закрыть',
    applyBtn: 'Применить',
    btnSave: 'Сохранить',
    btnCancel: 'Отмена',

    journalTitle: 'Журнал самоконтроля давления',
    journalSubtitle: 'Все измерения, история и средние значения по дням и неделям',
    tabByDays: 'По дням',
    tabByWeeks: 'По неделям',
    tabAllReadings: 'Все измерения',
    daysSummary: 'Группировка по дням с утренними и вечерними средними',
    weeksSummary: 'Группировка по неделям с динамикой и процентом нормы',
    totalDaysCount: 'Всего дней',
    totalWeeksCount: 'Всего недель',
    readingsCount: 'Измерений',
    medsTakenShort: 'Лекарства',
    morningAvg: 'Утро',
    eveningAvg: 'Вечер',
    rangeMinMax: 'Макс / Мин',
    filterPeriod: 'Период',
    filterStatus: 'Статус давления',
    filterTime: 'Время суток',
    filterAllTime: 'Все время',
    filterAllStatuses: 'Все статусы',
    filterAllTimes: 'Весь день',
    foundRecords: 'Найдено записей',
    resetFilters: 'Сбросить фильтры',
    nothingFound: 'Записей не найдено по выбранным фильтрам',
    deleteConfirm: 'Вы уверены, что хотите удалить этот замер?',

    symptomHeadache: 'Головная боль',
    symptomDizziness: 'Головокружение',
    symptomNausea: 'Тошнота',
    symptomTinnitus: 'Шум в ушах',
    symptomHeartPain: 'Боль в сердце / груди',
    symptomWeakness: 'Слабость / утомляемость',
    symptomShortnessBreath: 'Одышка',
    symptomAnxiety: 'Тревожность / стресс',
    symptomVisualFlashing: 'Мушки перед глазами',
    symptomGoodHealth: 'Отличное самочувствие',

    catHypotension: 'Гипотония',
    catOptimal: 'Оптимальное',
    catNormal: 'Нормальное',
    catHighNormal: 'Высокое нормальное',
    catHypertension1: 'Гипертония 1 ст.',
    catHypertension2: 'Гипертония 2 ст.',
    catCrisis: 'Гипертонический криз',

    catHypotensionDesc: 'Пониженное артериальное давление (ниже 100/60). Рекомендуется выпить воды и отдохнуть.',
    catOptimalDesc: 'Идеальное физиологическое давление (ниже 120/80).',
    catNormalDesc: 'Хорошее здоровое давление (120-129 / 80-84).',
    catHighNormalDesc: 'Предгипертония (130-139 / 85-89). Обратите внимание на режим отдыха.',
    catHypertension1Desc: 'Легкая гипертензия (140-159 / 90-99). Требуется регулярный мониторинг.',
    catHypertension2Desc: 'Умеренная/высокая гипертензия (160-179 / 100-109). Рекомендуется принять назначенные лекарства.',
    catCrisisDesc: 'Критически высокое давление (≥180 или ≥110). Срочно примите лекарство или вызовите скорую!',

    settingsTitle: 'Настройки дневника',
    settingsSubtitle: 'Язык, персонализация интерфейса, звуки и яркие цветовые темы',
    tabLanguage: 'Язык приложения',
    tabLanguageDesc: 'Выбор языка интерфейса: Украинский, Английский, Русский',
    tabAppearance: 'Тема, цвет и звук',
    tabProfiles: 'Профили семьи',
    tabMedications: 'Мои лекарства',
    tabDoctorReport: 'Отчет для врача',
    tabBackup: 'Резервная копия',
    tabGuide: 'Инструкция измерения',

    languageSectionTitle: '1. Язык приложения / Language:',
    languageSectionDesc: 'Выберите язык интерфейса (Украинский, Английский, Русский)',
    langUk: 'Українська',
    langUkDesc: 'Повний україномовний інтерфейс, медичні норми та поради',
    langEn: 'English',
    langEnDesc: 'Full English interface, standard medical guidance and metrics',
    langRu: 'Русский',
    langRuDesc: 'Полный русскоязычный интерфейс и рекомендации',

    themeSectionTitle: '2. Светлая или Темная тема оформления:',
    themeLight: 'Светлая тема',
    themeLightDesc: 'Чистый дневной интерфейс с высокой контрастностью',
    themeDark: 'Темная тема',
    themeDarkDesc: 'Комфортный ночной режим, берегущий зрение и батарею',

    soundSectionTitle: '3. Звуковое сопровождение и клики:',
    soundEnabled: 'Звук включен',
    soundDisabled: 'Звук выключен',
    soundDesc: 'Приятные звуковые сигналы при сохранении замера, переключении вкладок и предупреждениях',
    soundTestBtn: 'Проверить звук',
    soundToggleOn: 'Включить звук',
    soundToggleOff: 'Выключить звук',

    palettesTitle: '4. Яркие цветовые палитры фона:',
    paletteBlue: 'Яркий Синий / Лазурь',
    paletteBlueDesc: 'Медицинский лазурный сапфир, насыщенный чистый цвет',
    paletteOrange: 'Яркий Оранжевый / Янтарь',
    paletteOrangeDesc: 'Сочный теплый янтарный, солнечный и энергичный тон',
    paletteEmerald: 'Яркий Изумрудный / Зеленый',
    paletteEmeraldDesc: 'Свежий зеленый тон покоя, восстановления и пульса',
    paletteRuby: 'Яркий Рубиновый / Розовый',
    paletteRubyDesc: 'Яркий рубиново-розовый акцент кардиологии',
    palettePurple: 'Яркий Фиолетовый / Аметист',
    palettePurpleDesc: 'Насыщенный фиолетовый, благородный и выразительный градиент',
    paletteWhite: 'Классический Светлый / Нейтральный',
    paletteWhiteDesc: 'Чистый сдержанный минимализм без цветного градиента',

    statsOverviewTitle: 'Сводка показателей здоровья',
    totalReadings: 'Всего измерений',
    averageBp: 'Среднее давление',
    averagePulse: 'Средний пульс',
    normalShare: 'В норме',
    minMaxBp: 'Мин / Макс давление',
    lastReading: 'Последний замер',
    noReadingsYet: 'Еще нет сохраненных измерений',
    noReadings: 'Нет измерений',
    addFirstReading: 'Сделайте первый замер с помощью тонометра',
    filterAll: 'Все измерения',
    filterToday: 'Сегодня',
    filter7Days: '7 дней',
    filter30Days: '30 дней',
    filter90Days: '90 дней',
    searchPlaceholder: 'Поиск по симптомам, лекарствам, дате...',
    exportPdf: 'Экспорт для врача (PDF)',
    printReport: 'Печать отчета',

    trendRising: 'Тенденция к повышению',
    trendFalling: 'Тенденция к снижению',
    trendStable: 'Показатели стабильны',
    byDays: 'По дням',
    byWeeks: 'По неделям',
    byPoints: 'Все замеры',
    period7d: '7 дней',
    period14d: '14 дней',
    period30d: '30 дней',
    periodAll: 'Все время',
    ageNorms: 'Возрастная норма',
    zoneNormal: 'Норма',
    zonePrehypertension: 'Повышенный',
    zoneHypertension: 'Гипертония',
    zoneHypotension: 'Гипотония',
    avgPulse: 'Ср. пульс',
    avgBp: 'Ср. давление',
    morningVsEvening: 'Утро против вечера',
    morning: 'Утро',
    evening: 'Вечер',
    filterLevel: 'Уровень давления',
    maxBp: 'Макс. замер',
    minBp: 'Мин. замер',

    adviceTitle: 'Медицинский совет и рекомендации',
    adviceSubtitle: 'Анализ показателей согласно возрастным нормам и рекомендациям кардиолога',
    adviceNormComparison: 'Сравнение с возрастной нормой',
    adviceMedicationRecommendation: 'Рекомендации по лекарствам',
    adviceDisclaimer: 'Внимание: приложение не заменяет консультацию врача. При резком ухудшении состояния срочно вызовите скорую (103/112).',
    emergencyAlert: 'ВНИМАНИЕ: Критические показатели давления!',
    callDoctorNow: 'Срочно обратитесь к врачу или вызовите скорую!',
    adviceHeroTitle: 'Анализ давления и Совет по лекарствам',
    adviceHeroTag: 'Персонально',
    adviceHeroDesc: 'Автоматический расчет по возрастным нормам, оценка рисков и список лекарств',
    adviceHeroBtn: 'Получить совет врача',
  },
};

export const getTranslation = (lang: AppLanguage | string = 'uk'): Translations => {
  if (lang === 'en') return translations.en;
  if (lang === 'ru') return translations.ru;
  return translations.uk;
};

export function getCategoryTitle(cat: BpCategory, lang: AppLanguage | string = 'uk'): string {
  const t = getTranslation(lang);
  switch (cat) {
    case 'hypotension': return t.catHypotension;
    case 'optimal': return t.catOptimal;
    case 'normal': return t.catNormal;
    case 'high_normal': return t.catHighNormal;
    case 'hypertension_1': return t.catHypertension1;
    case 'hypertension_2': return t.catHypertension2;
    case 'crisis': return t.catCrisis;
    default: return t.catNormal;
  }
}

export function getCategoryDescription(cat: BpCategory, lang: AppLanguage | string = 'uk'): string {
  const t = getTranslation(lang);
  switch (cat) {
    case 'hypotension': return t.catHypotensionDesc;
    case 'optimal': return t.catOptimalDesc;
    case 'normal': return t.catNormalDesc;
    case 'high_normal': return t.catHighNormalDesc;
    case 'hypertension_1': return t.catHypertension1Desc;
    case 'hypertension_2': return t.catHypertension2Desc;
    case 'crisis': return t.catCrisisDesc;
    default: return t.catNormalDesc;
  }
}
