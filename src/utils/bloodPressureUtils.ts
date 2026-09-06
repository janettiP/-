import { AgeNormRange, AppLanguage, BpCategory, BpReading, CategoryInfo, Gender, StatusColor, UserProfile } from '../types';

/**
 * Вікові норми тиску згідно з рекомендаціями кардіологів
 */
export const AGE_NORMS_TABLE: AgeNormRange[] = [
  {
    ageMin: 18,
    ageMax: 29,
    label: '18–29 років (Молодий вік)',
    maleSys: [110, 125],
    maleDia: [70, 80],
    femaleSys: [105, 120],
    femaleDia: [65, 75],
    pulseRange: [60, 80],
    description: 'У молодому віці судини еластичні. Оптимальний тиск близько 115–120 / 70–75.',
  },
  {
    ageMin: 30,
    ageMax: 39,
    label: '30–39 років (Зрілий вік)',
    maleSys: [115, 128],
    maleDia: [75, 82],
    femaleSys: [110, 125],
    femaleDia: [70, 80],
    pulseRange: [60, 80],
    description: 'Стабільні показники. Рекомендується контролювати рівень стресу та сольовий баланс.',
  },
  {
    ageMin: 40,
    ageMax: 49,
    label: '40–49 років (Середній вік)',
    maleSys: [120, 135],
    maleDia: [78, 85],
    femaleSys: [118, 132],
    femaleDia: [75, 83],
    pulseRange: [60, 82],
    description: 'Починаються природні судинні зміни. Допустимий систолічний тиск до 130–135.',
  },
  {
    ageMin: 50,
    ageMax: 59,
    label: '50–59 років (Передпенсійний вік)',
    maleSys: [125, 140],
    maleDia: [80, 88],
    femaleSys: [125, 140],
    femaleDia: [80, 88],
    pulseRange: [62, 85],
    description: 'Гормональна перебудова у жінок та судинний тонус у чоловіків. Важливий регулярний контроль.',
  },
  {
    ageMin: 60,
    ageMax: 69,
    label: '60–69 років (Похилий вік)',
    maleSys: [130, 145],
    maleDia: [80, 90],
    femaleSys: [130, 145],
    femaleDia: [80, 90],
    pulseRange: [60, 85],
    description: 'Цільовий тиск у літніх зазвичай тримається в межах 130–140/80–89 мм рт. ст.',
  },
  {
    ageMin: 70,
    ageMax: 120,
    label: '70+ років (Старечий вік)',
    maleSys: [135, 150],
    maleDia: [75, 90],
    femaleSys: [135, 150],
    femaleDia: [75, 90],
    pulseRange: [60, 85],
    description: 'Помірна ізольована систолічна гіпертензія поширена. Різко знижувати не рекомендується.',
  },
];

/**
 * Отримати норму тиску за віком та статтю
 */
export function getNormsForAge(age: number, gender: Gender = 'female'): {
  sysMin: number;
  sysMax: number;
  diaMin: number;
  diaMax: number;
  normText: string;
  info: AgeNormRange;
} {
  const norm = AGE_NORMS_TABLE.find(
    (n) => age >= n.ageMin && (n.ageMax === undefined || age <= n.ageMax)
  ) || AGE_NORMS_TABLE[2]; // fallback to 40-49

  const isMale = gender === 'male';
  const sysRange = isMale ? norm.maleSys : norm.femaleSys;
  const diaRange = isMale ? norm.maleDia : norm.femaleDia;

  return {
    sysMin: sysRange[0],
    sysMax: sysRange[1],
    diaMin: diaRange[0],
    diaMax: diaRange[1],
    normText: `${sysRange[0]}–${sysRange[1]} / ${diaRange[0]}–${diaRange[1]} мм рт. ст.`,
    info: norm,
  };
}

/**
 * Класифікація показань тиску за ВООЗ та кардіологічними стандартами
 */
export function classifyBloodPressure(sys: number, dia: number, lang: AppLanguage | string = 'uk'): CategoryInfo {
  if (sys >= 180 || dia >= 110) {
    if (lang === 'en') {
      return {
        category: 'crisis',
        color: 'red',
        title: 'HYPERTENSIVE CRISIS! Emergency / 911',
        subtitle: 'Critically dangerous blood pressure',
        badge: 'CRITICAL',
        advice: 'Sit down, stay calm. Take emergency medication if prescribed. If chest pain, shortness of breath or numbness occurs, CALL EMERGENCY SERVICES IMMEDIATELY!',
        actionRequired: '🚨 Emergency: sit calmly, call emergency services or take prescribed emergency medication.',
        iconName: 'AlertOctagon',
      };
    }
    if (lang === 'ru') {
      return {
        category: 'crisis',
        color: 'red',
        title: 'КРИЗ! Срочно к врачу / 103',
        subtitle: 'Критически опасное давление',
        badge: 'КРИТИЧЕСКИЙ',
        advice: 'Примите положение полусидя, не паникуйте. Примите препарат экстренной помощи (если назначен врачом). При боли в груди или одышке — СРОЧНО вызывайте скорую помощь!',
        actionRequired: '🚨 Экстренная помощь: сядьте спокойно, вызовите скорую или примите назначенное средство.',
        iconName: 'AlertOctagon',
      };
    }
    return {
      category: 'crisis',
      color: 'red',
      title: 'КРИЗ! Терміново до лікаря / 103',
      subtitle: 'Критично небезпечний тиск',
      badge: 'КРИТИЧНИЙ',
      advice: 'Прийміть положення напівсидячи, не панікуйте. Прийміть препарат екстреної допомоги (якщо призначено лікарем). Якщо тиск не знижується або є біль у грудях, задишка, оніміння — ТЕРМІНОВО викликайте швидку допомогу (103)!',
      actionRequired: '🚨 Екстрена допомога: сядьте спокійно, викличте швидку або прийміть призначений лікарем засіб для екстреного зниження.',
      iconName: 'AlertOctagon',
    };
  }

  if (sys >= 160 || dia >= 100) {
    if (lang === 'en') {
      return {
        category: 'hypertension_2',
        color: 'red',
        title: 'Stage 2-3 Hypertension',
        subtitle: 'High Alert! Consult doctor',
        badge: 'HIGH ALERT',
        advice: 'Blood pressure is significantly elevated. Take prescribed antihypertensive medication. Remeasure in 30 minutes. Contact doctor if feeling unwell.',
        actionRequired: '💊 Take prescribed hypertension medication, rest for 30 minutes and re-test.',
        iconName: 'AlertTriangle',
      };
    }
    if (lang === 'ru') {
      return {
        category: 'hypertension_2',
        color: 'red',
        title: 'Крайне высокое (2-3 ст.)',
        subtitle: 'Тревога! Обратитесь к врачу',
        badge: 'ВЫСОКАЯ ТРЕВОГА',
        advice: 'Давление значительно выше нормы. Необходим прием назначенных врачом гипотензивных препаратов. Перемерьте через 30 минут.',
        actionRequired: '💊 Примите назначенные таблетки от давления, отдохните 30 минут и перемерьте.',
        iconName: 'AlertTriangle',
      };
    }
    return {
      category: 'hypertension_2',
      color: 'red',
      title: 'Вкрай високий (2-3 ст.)',
      subtitle: 'Тривога! Зверніться до лікаря',
      badge: 'ВИСОКА ТРИВОГА',
      advice: 'Тиск значно вищий за норму. Необхідний прийом призначених лікарем гіпотензивних препаратів. Виміряйте повторно через 30 хвилин. При збереженні або погіршенні самопочуття зв\'яжіться з лікуючим лікарем.',
      actionRequired: '💊 Прийміть призначені таблетки від гіпертонії, відпочиньте 30 хвилин і переміряйте.',
      iconName: 'AlertTriangle',
    };
  }

  // Підвищений (ЖОВТИЙ - Таблетки)
  if (sys >= 140 || dia >= 90) {
    if (lang === 'en') {
      return {
        category: 'hypertension_1',
        color: 'yellow',
        title: 'Stage 1 Hypertension',
        subtitle: 'Yellow level: check medication',
        badge: 'MEDICATION',
        advice: 'Pressure exceeds target limits. Verify whether regular medications were taken. Avoid caffeine, rest and breathe calmly.',
        actionRequired: '💊 Check your regular blood pressure medications and ensure rest.',
        iconName: 'Pill',
      };
    }
    if (lang === 'ru') {
      return {
        category: 'hypertension_1',
        color: 'yellow',
        title: 'Повышенное (1 степень)',
        subtitle: 'Желтый уровень: примите таблетки',
        badge: 'ТАБЛЕТКИ',
        advice: 'Давление превышает целевые нормы. Если назначена регулярная терапия, проверьте прием лекарств. Исключите кофеин и нагрузки.',
        actionRequired: '💊 Проверьте прием назначенных таблеток от давления, обеспечьте покой.',
        iconName: 'Pill',
      };
    }
    return {
      category: 'hypertension_1',
      color: 'yellow',
      title: 'Підвищений (1 ступінь)',
      subtitle: 'Жовтий рівень: прийміть таблетки',
      badge: 'ТАБЛЕТКИ',
      advice: 'Тиск перевищує цільові норми. Якщо вам призначена регулярна базисна терапія, перевірте прийом ліків. Виключіть кофеїн, міцний чай, фізичне навантаження, дихайте спокійно та рівно.',
      actionRequired: '💊 Перевірте прийом призначених таблеток від тиску, забезпечте спокій.',
      iconName: 'Pill',
    };
  }

  if (sys >= 130 || dia >= 85) {
    if (lang === 'en') {
      return {
        category: 'high_normal',
        color: 'yellow',
        title: 'High Normal',
        subtitle: 'Caution: monitor trend',
        badge: 'CAUTION',
        advice: 'Borderline pressure. Limit sodium intake, avoid stress, and remeasure in the evening.',
        actionRequired: '⚠️ Reduce workload, drink a glass of water, rest.',
        iconName: 'Info',
      };
    }
    if (lang === 'ru') {
      return {
        category: 'high_normal',
        color: 'yellow',
        title: 'Высокое нормальное',
        subtitle: 'Внимание: следите за динамикой',
        badge: 'ВНИМАНИЕ',
        advice: 'Пограничное давление. Рекомендуется ограничить соль, избегать стресса и измерить повторно вечером.',
        actionRequired: '⚠️ Снизьте нагрузку, выпейте стакан воды, отдохните.',
        iconName: 'Info',
      };
    }
    return {
      category: 'high_normal',
      color: 'yellow',
      title: 'Високий нормальний',
      subtitle: 'Увага: стежте за динамікою',
      badge: 'УВАГА',
      advice: 'Граничний тиск. Рекомендується обмежити сіль, уникати стресу, провітрити приміщення та виміряти повторно ввечері.',
      actionRequired: '⚠️ Знизьте навантаження, випийте склянку чистої води, відпочиньте.',
      iconName: 'Info',
    };
  }

  // Знижений (СИНІЙ)
  if (sys < 90 || dia < 60) {
    if (lang === 'en') {
      return {
        category: 'hypotension',
        color: 'blue',
        title: 'Low Pressure (Hypotension)',
        subtitle: 'Below normal',
        badge: 'LOW',
        advice: 'Blood pressure is below normal. Drink warm sweet tea, rest with legs slightly elevated, avoid sudden standing.',
        actionRequired: '💧 Drink warm sweet tea or water, rest lying down.',
        iconName: 'ArrowDownCircle',
      };
    }
    if (lang === 'ru') {
      return {
        category: 'hypotension',
        color: 'blue',
        title: 'Пониженное давление (Гипотония)',
        subtitle: 'Ниже нормы',
        badge: 'ПОНИЖЕННОЕ',
        advice: 'Давление ниже нормы. Выпейте сладкий чай, проветрите комнату, прилягте и поднимите ноги выше уровня тела.',
        actionRequired: '💧 Выпейте сладкий чай или воду, отдохните полулежа.',
        iconName: 'ArrowDownCircle',
      };
    }
    return {
      category: 'hypotension',
      color: 'blue',
      title: 'Знижений тиск (Гіпотонія)',
      subtitle: 'Нижче норми',
      badge: 'ЗНИЖЕНИЙ',
      advice: 'Тиск нижче норми. Випийте теплий солодкий чай, провітріть кімнату, приляжте та підніміть ноги вище рівня тіла. При запамороченні уникайте різких рухів.',
      actionRequired: '💧 Випийте солодкий чай або воду, відпочиньте напівлежачи.',
      iconName: 'ArrowDownCircle',
    };
  }

  // Оптимальний / Нормальний (ЗЕЛЕНИЙ - Стеж за здоров'ям)
  if (sys < 120 && dia < 80) {
    if (lang === 'en') {
      return {
        category: 'optimal',
        color: 'green',
        title: 'Optimal Blood Pressure',
        subtitle: 'Green level: normal, maintain your health!',
        badge: 'EXCELLENT',
        advice: 'Ideal cardiovascular numbers. Keep up healthy physical activity and balanced nutrition!',
        actionRequired: '✅ Excellent! Keep tracking your diary and staying healthy.',
        iconName: 'CheckCircle2',
      };
    }
    if (lang === 'ru') {
      return {
        category: 'optimal',
        color: 'green',
        title: 'Оптимальное давление',
        subtitle: 'Зеленый уровень: норма, следи за здоровьем!',
        badge: 'ОТЛИЧНО',
        advice: 'Идеальные показатели сердечно-сосудистой системы. Продолжайте вести здоровый образ жизни!',
        actionRequired: '✅ Всё отлично! Продолжайте вести дневник и следить за здоровьем.',
        iconName: 'CheckCircle2',
      };
    }
    return {
      category: 'optimal',
      color: 'green',
      title: 'Оптимальний тиск',
      subtitle: 'Зелений рівень: норма, стеж за здоров\'ям!',
      badge: 'ВІДМІННО',
      advice: 'Ідеальні показники серцево-судинної системи. Продовжуйте дотримуватися здорового способу життя, рухайтеся та збалансовано харчуйтеся!',
      actionRequired: '✅ Все чудово! Продовжуйте вести щоденник і стежити за здоров\'ям.',
      iconName: 'CheckCircle2',
    };
  }

  if (lang === 'en') {
    return {
      category: 'normal',
      color: 'green',
      title: 'Normal Blood Pressure',
      subtitle: 'Green level: within normal limits',
      badge: 'NORMAL',
      advice: 'Readings are within standard healthy limits. Heart and blood vessels work reliably.',
      actionRequired: '✅ Blood pressure is normal. Maintain good rest and sleep habits.',
      iconName: 'CheckCircle',
    };
  }
  if (lang === 'ru') {
    return {
      category: 'normal',
      color: 'green',
      title: 'Нормальное давление',
      subtitle: 'Зеленый уровень: в пределах нормы',
      badge: 'НОРМА',
      advice: 'Показатели в пределах стандартной нормы. Сердце и сосуды работают стабильно.',
      actionRequired: '✅ Давление в норме. Соблюдайте режим сна и отдыха.',
      iconName: 'CheckCircle',
    };
  }

  return {
    category: 'normal',
    color: 'green',
    title: 'Нормальний тиск',
    subtitle: 'Зелений рівень: у межах норми',
    badge: 'НОРМА',
    advice: 'Показники в межах стандартної норми. Серце і судини працюють стабільно.',
    actionRequired: '✅ Тиск у нормі. Зберігайте режим відпочинку і сну.',
    iconName: 'CheckCircle',
  };
}

/**
 * Класифікація пульсу
 */
export function classifyPulse(pulse: number, lang: AppLanguage | string = 'uk'): {
  status: 'low' | 'normal' | 'elevated' | 'high';
  text: string;
  color: StatusColor;
} {
  if (pulse < 55) {
    const text = lang === 'en' ? 'Bradycardia (slow)' : lang === 'ru' ? 'Брадикардия (замедленный)' : 'Брадикардія (уповільнений)';
    return { status: 'low', text, color: 'blue' };
  }
  if (pulse <= 85) {
    const text = lang === 'en' ? 'Pulse is normal' : lang === 'ru' ? 'Пульс в норме' : 'Пульс у нормі';
    return { status: 'normal', text, color: 'green' };
  }
  if (pulse <= 100) {
    const text = lang === 'en' ? 'Mildly elevated pulse' : lang === 'ru' ? 'Умеренно учащенный' : 'Помірно прискорений';
    return { status: 'elevated', text, color: 'yellow' };
  }
  const text = lang === 'en' ? 'Tachycardia (fast)' : lang === 'ru' ? 'Тахикардия (учащенный)' : 'Тахікардія (прискорений)';
  return { status: 'high', text, color: 'red' };
}

/**
 * Визначення часу доби за ISO датою або часом
 */
export function getTimeOfDay(date: Date = new Date()): 'morning' | 'day' | 'evening' | 'night' {
  const hours = date.getHours();
  if (hours >= 5 && hours < 12) return 'morning';
  if (hours >= 12 && hours < 17) return 'day';
  if (hours >= 17 && hours < 22) return 'evening';
  return 'night';
}

export function getTimeOfDayLabel(tod: 'morning' | 'day' | 'evening' | 'night', lang: AppLanguage | string = 'uk'): string {
  switch (tod) {
    case 'morning':
      return lang === 'en' ? 'Morning (05:00–12:00)' : lang === 'ru' ? 'Утро (05:00–12:00)' : 'Ранок (05:00–12:00)';
    case 'day':
      return lang === 'en' ? 'Afternoon (12:00–17:00)' : lang === 'ru' ? 'День (12:00–17:00)' : 'День (12:00–17:00)';
    case 'evening':
      return lang === 'en' ? 'Evening (17:00–22:00)' : lang === 'ru' ? 'Вечер (17:00–22:00)' : 'Вечір (17:00–22:00)';
    case 'night':
      return lang === 'en' ? 'Night (22:00–05:00)' : lang === 'ru' ? 'Ночь (22:00–05:00)' : 'Ніч (22:00–05:00)';
  }
}

/**
 * Форматування дати і часу з локалізацією
 */
export function formatRussianDateTime(isoString: string, lang: AppLanguage | string = 'uk'): {
  dateStr: string;
  timeStr: string;
  fullStr: string;
  relativeStr: string;
} {
  const d = new Date(isoString);
  const now = new Date();
  
  const localeCode = lang === 'en' ? 'en-US' : lang === 'ru' ? 'ru-RU' : 'uk-UA';
  const timeStr = d.toLocaleTimeString(localeCode, { hour: '2-digit', minute: '2-digit' });
  const dateStr = d.toLocaleDateString(localeCode, { day: 'numeric', month: 'short', year: 'numeric' });
  
  const isToday = d.toDateString() === now.toDateString();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday = d.toDateString() === yesterday.toDateString();

  const todayLabel = lang === 'en' ? 'Today' : lang === 'ru' ? 'Сегодня' : 'Сьогодні';
  const yesterdayLabel = lang === 'en' ? 'Yesterday' : lang === 'ru' ? 'Вчера' : 'Вчора';
  const atLabel = lang === 'en' ? 'at' : lang === 'ru' ? 'в' : 'о';

  let relativeStr = dateStr;
  if (isToday) relativeStr = `${todayLabel}, ${timeStr}`;
  else if (isYesterday) relativeStr = `${yesterdayLabel}, ${timeStr}`;

  return {
    dateStr,
    timeStr,
    fullStr: `${dateStr} ${atLabel} ${timeStr}`,
    relativeStr,
  };
}

/**
 * Розрахунок індексу маси тіла (ІМТ)
 */
export function calculateBmi(heightCm?: number, weightKg?: number): {
  bmi: number | null;
  label: string;
  color: StatusColor;
} {
  if (!heightCm || !weightKg || heightCm <= 0 || weightKg <= 0) {
    return { bmi: null, label: 'Не вказано', color: 'green' };
  }
  const heightM = heightCm / 100;
  const bmiVal = Number((weightKg / (heightM * heightM)).toFixed(1));

  if (bmiVal < 18.5) return { bmi: bmiVal, label: 'Дефіцит ваги', color: 'blue' };
  if (bmiVal < 25) return { bmi: bmiVal, label: 'Нормальна вага', color: 'green' };
  if (bmiVal < 30) return { bmi: bmiVal, label: 'Надлишкова вага', color: 'yellow' };
  return { bmi: bmiVal, label: 'Ожиріння', color: 'red' };
}

/**
 * Генерація початкового профілю та демонстраційних даних
 */
export function getInitialDemoProfile(): UserProfile {
  const norm = getNormsForAge(58, 'female');
  return {
    id: 'profile_default',
    name: 'Мій профіль',
    age: 58,
    gender: 'female',
    heightCm: 165,
    weightKg: 68,
    targetSysMin: norm.sysMin,
    targetSysMax: norm.sysMax,
    targetDiaMin: norm.diaMin,
    targetDiaMax: norm.diaMax,
    diagnoses: ['Артеріальна гіпертензія 1 ст.', 'Метеочутливість'],
    allergies: 'Немає',
    emergencyContact: '+380 (50) 000-00-00 (Донька Ганна)',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function getInitialDemoMedications(profileId: string) {
  return [
    {
      id: 'med_1',
      profileId,
      name: 'Лозартан (Лориста)',
      dosage: '50 мг',
      frequency: 'Вранці, 1 таб. натщесерце',
      timeOfDay: ['morning'] as ('morning' | 'day' | 'evening' | 'night')[],
      purpose: 'Базовий контроль тиску',
      active: true,
      notes: 'Не пропускати ранковий прийом',
    },
    {
      id: 'med_2',
      profileId,
      name: 'Амлодипін',
      dosage: '5 мг',
      frequency: 'Ввечері, 1 таб.',
      timeOfDay: ['evening'] as ('morning' | 'day' | 'evening' | 'night')[],
      purpose: 'Судинорозширювальний засіб',
      active: true,
      notes: 'Приймати після вечері',
    },
    {
      id: 'med_3',
      profileId,
      name: 'Каптоприл (Швидка допомога)',
      dosage: '25 мг',
      frequency: 'При тиску > 160 під язик',
      timeOfDay: ['morning', 'day', 'evening', 'night'] as ('morning' | 'day' | 'evening' | 'night')[],
      purpose: 'Екстрене зниження при кризі',
      active: true,
      notes: 'За призначенням лікаря покласти під язик',
    },
  ];
}

export const COMMON_SYMPTOMS = [
  'Головний біль (потилиця/скроні)',
  'Запаморочення',
  'Шум / дзвін у вухах',
  'Мушки перед очима',
  'Тяжкість / біль у грудях',
  'Прискорене серцебиття',
  'Задишка при ходьбі',
  'Слабкість / млявість',
  'Нудота',
  'Тривога / нервовий стрес',
  'Після чаю / кави',
  'Після фіз. навантаження',
  'Метеочутливість (погода)',
  'Самопочуття хороше',
];

export function getInitialDemoReadings(profileId: string): BpReading[] {
  const now = new Date();
  const readings: BpReading[] = [];

  const demoData = [
    { daysAgo: 0, hours: 8, sys: 122, dia: 78, pulse: 68, tod: 'morning', med: true, sym: [], mood: 'great', hand: 'left' },
    { daysAgo: 0, hours: 19, sys: 135, dia: 84, pulse: 74, tod: 'evening', med: true, sym: ['Втома під вечір'], mood: 'normal', hand: 'left' },
    { daysAgo: 1, hours: 8, sys: 118, dia: 76, pulse: 65, tod: 'morning', med: true, sym: [], mood: 'great', hand: 'left' },
    { daysAgo: 1, hours: 20, sys: 142, dia: 88, pulse: 80, tod: 'evening', med: true, sym: ['Шум у вухах', 'Легкий головний біль'], mood: 'tired', hand: 'right', note: 'Погода змінювалася, дощ' },
    { daysAgo: 2, hours: 8, sys: 124, dia: 79, pulse: 70, tod: 'morning', med: true, sym: [], mood: 'normal', hand: 'left' },
    { daysAgo: 2, hours: 21, sys: 128, dia: 82, pulse: 72, tod: 'evening', med: true, sym: [], mood: 'great', hand: 'left' },
    { daysAgo: 3, hours: 9, sys: 138, dia: 86, pulse: 76, tod: 'morning', med: false, sym: ['Тяжкість у потилиці'], mood: 'stressed', hand: 'right', note: 'Забула ранкову таблетку' },
    { daysAgo: 3, hours: 14, sys: 125, dia: 80, pulse: 69, tod: 'day', med: true, sym: [], mood: 'normal', hand: 'left', note: 'Прийняла таблетку о 10:00' },
    { daysAgo: 4, hours: 8, sys: 120, dia: 75, pulse: 66, tod: 'morning', med: true, sym: [], mood: 'great', hand: 'left' },
    { daysAgo: 5, hours: 8, sys: 126, dia: 81, pulse: 71, tod: 'morning', med: true, sym: [], mood: 'normal', hand: 'left' },
    { daysAgo: 6, hours: 18, sys: 148, dia: 92, pulse: 84, tod: 'evening', med: true, sym: ['Стрес на роботі'], mood: 'stressed', hand: 'left' },
  ];

  demoData.forEach((item, idx) => {
    const d = new Date(now);
    d.setDate(now.getDate() - item.daysAgo);
    d.setHours(item.hours, Math.floor(Math.random() * 40) + 10, 0, 0);

    readings.push({
      id: `reading_demo_${idx + 1}`,
      profileId,
      timestamp: d.toISOString(),
      systolic: item.sys,
      diastolic: item.dia,
      pulse: item.pulse,
      hand: item.hand as 'left' | 'right',
      takenMedication: item.med,
      symptoms: item.sym,
      mood: item.mood as any,
      notes: item.note,
      timeOfDay: item.tod as any,
    });
  });

  return readings;
}
