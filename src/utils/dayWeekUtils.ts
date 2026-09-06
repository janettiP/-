import { AppLanguage, BpReading, StatusColor } from '../types';
import { classifyBloodPressure } from './bloodPressureUtils';

export interface DayGroup {
  dateKey: string; // YYYY-MM-DD
  date: Date;
  dayLabel: string; // "Сьогодні, 25 серпня", "Вчора, 24 серпня", "Пн, 23 серп"
  shortDate: string; // "25 серп"
  weekday: string; // "Вівторок"
  readings: BpReading[];
  totalReadings: number;
  avgSys: number;
  avgDia: number;
  avgPulse: number;
  morningAvgSys: number | null;
  morningAvgDia: number | null;
  eveningAvgSys: number | null;
  eveningAvgDia: number | null;
  maxSys: number;
  minSys: number;
  medsTakenCount: number;
  dominantColor: StatusColor;
  statusBadge: string;
}

export interface WeekGroup {
  weekKey: string; // "2026-W34"
  weekNumber: number;
  year: number;
  startDate: Date;
  endDate: Date;
  weekLabel: string; // "Поточний тиждень (19–25 серп)"
  rangeLabel: string; // "19 серп – 25 серп"
  isCurrentWeek: boolean;
  isPreviousWeek: boolean;
  readings: BpReading[];
  dayGroups: DayGroup[];
  totalReadings: number;
  avgSys: number;
  avgDia: number;
  avgPulse: number;
  morningAvgSys: number | null;
  morningAvgDia: number | null;
  eveningAvgSys: number | null;
  eveningAvgDia: number | null;
  maxSys: number;
  minSys: number;
  greenCount: number;
  yellowCount: number;
  redCount: number;
  blueCount: number;
  normalPercent: number;
  dominantColor: StatusColor;
  statusBadge: string;
  diffFromPrevSys?: number; // e.g. -4
  diffFromPrevDia?: number; // e.g. -2
}

const MONTHS: Record<AppLanguage, { genitive: string[]; short: string[] }> = {
  uk: {
    genitive: [
      'січня', 'лютого', 'березня', 'квітня', 'травня', 'червня',
      'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'
    ],
    short: ['січ', 'лют', 'бер', 'кві', 'тра', 'чер', 'лип', 'серп', 'вер', 'жов', 'лис', 'груд']
  },
  ru: {
    genitive: [
      'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
      'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'
    ],
    short: ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек']
  },
  en: {
    genitive: [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ],
    short: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  }
};

const WEEKDAYS: Record<AppLanguage, string[]> = {
  uk: ['Неділя', 'Понеділок', 'Вівторок', 'Середа', 'Четвер', 'П\'ятниця', 'Субота'],
  ru: ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
};

/**
 * Отримати початок дня (00:00:00.000)
 */
export function getStartOfDay(d: Date): Date {
  const res = new Date(d);
  res.setHours(0, 0, 0, 0);
  return res;
}

/**
 * Отримати номер тижня у році за ISO
 */
export function getIsoWeekNumber(d: Date): { year: number; week: number } {
  const date = new Date(d.getTime());
  date.setHours(0, 0, 0, 0);
  // Thursday in current week decides the year.
  date.setDate(date.getDate() + 3 - ((date.getDay() + 6) % 7));
  const week1 = new Date(date.getFullYear(), 0, 4);
  // Adjust to Thursday in week 1 and count number of weeks from date to week1.
  const weekNumber = 1 + Math.round(((date.getTime() - week1.getTime()) / 86400000 - 3 + ((week1.getDay() + 6) % 7)) / 7);
  return { year: date.getFullYear(), week: weekNumber };
}

/**
 * Отримати понеділок тижня
 */
export function getMondayOfWeek(d: Date): Date {
  const date = new Date(d);
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  const mon = new Date(date.setDate(diff));
  mon.setHours(0, 0, 0, 0);
  return mon;
}

/**
 * Форматувати дату в день (наприклад: Сьогодні, 25 серпня / Вчора / Пн, 24 серп)
 */
export function formatDayLabel(date: Date, lang: AppLanguage | string = 'uk'): { dayLabel: string; shortDate: string; weekday: string } {
  const now = new Date();
  const today = getStartOfDay(now);
  const target = getStartOfDay(date);

  const diffDays = Math.round((today.getTime() - target.getTime()) / (1000 * 3600 * 24));
  const dayNum = date.getDate();
  const safeLang = (lang === 'en' || lang === 'ru') ? lang : 'uk';
  const monthData = MONTHS[safeLang] || MONTHS.uk;
  const monthName = monthData.genitive[date.getMonth()];
  const monthShort = monthData.short[date.getMonth()];
  const weekday = (WEEKDAYS[safeLang] || WEEKDAYS.uk)[date.getDay()];

  let prefix = '';
  if (diffDays === 0) {
    prefix = lang === 'uk' ? 'Сьогодні, ' : lang === 'en' ? 'Today, ' : 'Сегодня, ';
  } else if (diffDays === 1) {
    prefix = lang === 'uk' ? 'Вчора, ' : lang === 'en' ? 'Yesterday, ' : 'Вчера, ';
  } else if (diffDays === 2) {
    prefix = lang === 'uk' ? 'Позавчора, ' : lang === 'en' ? '2 days ago, ' : 'Позавчера, ';
  } else {
    prefix = `${weekday}, `;
  }

  const dayLabel = lang === 'en' ? `${prefix}${monthName} ${dayNum}` : `${prefix}${dayNum} ${monthName}`;
  const shortDate = lang === 'en' ? `${monthShort} ${dayNum}` : `${dayNum} ${monthShort}`;

  return { dayLabel, shortDate, weekday };
}

/**
 * Групувати вимірювання за календарними днями
 */
export function groupReadingsByDay(readings: BpReading[], lang: AppLanguage | string = 'uk'): DayGroup[] {
  if (readings.length === 0) return [];

  // Згрупувати за ключем YYYY-MM-DD
  const map = new Map<string, BpReading[]>();

  readings.forEach((r) => {
    const d = new Date(r.timestamp);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (!map.has(key)) {
      map.set(key, []);
    }
    map.get(key)!.push(r);
  });

  const dayGroups: DayGroup[] = [];

  map.forEach((dayReadings, dateKey) => {
    // Сортування всередині дня (від нових до старих)
    dayReadings.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    const sampleDate = new Date(dayReadings[0].timestamp);
    const { dayLabel, shortDate, weekday } = formatDayLabel(sampleDate, lang);

    const total = dayReadings.length;
    const avgSys = Math.round(dayReadings.reduce((s, r) => s + r.systolic, 0) / total);
    const avgDia = Math.round(dayReadings.reduce((s, r) => s + r.diastolic, 0) / total);
    const avgPulse = Math.round(dayReadings.reduce((s, r) => s + r.pulse, 0) / total);

    const morningReadings = dayReadings.filter((r) => r.timeOfDay === 'morning');
    const eveningReadings = dayReadings.filter((r) => r.timeOfDay === 'evening');

    const morningAvgSys = morningReadings.length
      ? Math.round(morningReadings.reduce((s, r) => s + r.systolic, 0) / morningReadings.length)
      : null;
    const morningAvgDia = morningReadings.length
      ? Math.round(morningReadings.reduce((s, r) => s + r.diastolic, 0) / morningReadings.length)
      : null;

    const eveningAvgSys = eveningReadings.length
      ? Math.round(eveningReadings.reduce((s, r) => s + r.systolic, 0) / eveningReadings.length)
      : null;
    const eveningAvgDia = eveningReadings.length
      ? Math.round(eveningReadings.reduce((s, r) => s + r.diastolic, 0) / eveningReadings.length)
      : null;

    const maxSys = Math.max(...dayReadings.map((r) => r.systolic));
    const minSys = Math.min(...dayReadings.map((r) => r.systolic));

    const medsTakenCount = dayReadings.filter((r) => r.takenMedication || (r.medicationsTaken && r.medicationsTaken.length > 0)).length;

    // Визначаємо домінантний статус за день
    let dominantColor: StatusColor = 'green';
    let hasRed = false;
    let hasYellow = false;
    let hasBlue = false;

    dayReadings.forEach((r) => {
      const cat = classifyBloodPressure(r.systolic, r.diastolic, lang);
      if (cat.color === 'red') hasRed = true;
      if (cat.color === 'yellow') hasYellow = true;
      if (cat.color === 'blue') hasBlue = true;
    });

    if (hasRed) dominantColor = 'red';
    else if (hasYellow) dominantColor = 'yellow';
    else if (hasBlue) dominantColor = 'blue';

    const avgCat = classifyBloodPressure(avgSys, avgDia, lang);

    dayGroups.push({
      dateKey,
      date: sampleDate,
      dayLabel,
      shortDate,
      weekday,
      readings: dayReadings,
      totalReadings: total,
      avgSys,
      avgDia,
      avgPulse,
      morningAvgSys,
      morningAvgDia,
      eveningAvgSys,
      eveningAvgDia,
      maxSys,
      minSys,
      medsTakenCount,
      dominantColor,
      statusBadge: avgCat.badge,
    });
  });

  // Сортування днів: найсвіжіші дні першими
  dayGroups.sort((a, b) => b.date.getTime() - a.date.getTime());

  return dayGroups;
}

/**
 * Групувати вимірювання за календарними тижнями
 */
export function groupReadingsByWeek(readings: BpReading[], lang: AppLanguage | string = 'uk'): WeekGroup[] {
  if (readings.length === 0) return [];

  const dayGroups = groupReadingsByDay(readings, lang);
  const now = new Date();
  const currentWeekInfo = getIsoWeekNumber(now);
  const prevWeekDate = new Date(now.getTime() - 7 * 86400000);
  const prevWeekInfo = getIsoWeekNumber(prevWeekDate);
  const safeLang = (lang === 'en' || lang === 'ru') ? lang : 'uk';
  const monthData = MONTHS[safeLang] || MONTHS.uk;

  // Групуємо за WeekKey
  const weekMap = new Map<string, { days: DayGroup[]; allReadings: BpReading[]; mon: Date }>();

  dayGroups.forEach((dg) => {
    const { year, week } = getIsoWeekNumber(dg.date);
    const key = `${year}-W${String(week).padStart(2, '0')}`;
    const mon = getMondayOfWeek(dg.date);

    if (!weekMap.has(key)) {
      weekMap.set(key, { days: [], allReadings: [], mon });
    }
    const item = weekMap.get(key)!;
    item.days.push(dg);
    item.allReadings.push(...dg.readings);
  });

  const weekGroups: WeekGroup[] = [];

  weekMap.forEach((val, weekKey) => {
    const { days, allReadings, mon } = val;
    const sun = new Date(mon);
    sun.setDate(sun.getDate() + 6);

    const [yearStr, weekStr] = weekKey.split('-W');
    const year = Number(yearStr);
    const weekNumber = Number(weekStr);

    const isCurrentWeek = year === currentWeekInfo.year && weekNumber === currentWeekInfo.week;
    const isPreviousWeek = year === prevWeekInfo.year && weekNumber === prevWeekInfo.week;

    const monDay = mon.getDate();
    const monMonth = monthData.short[mon.getMonth()];
    const sunDay = sun.getDate();
    const sunMonth = monthData.short[sun.getMonth()];

    const rangeLabel = lang === 'en'
      ? `${monMonth} ${monDay} – ${sunMonth} ${sunDay}`
      : `${monDay} ${monMonth} – ${sunDay} ${sunMonth}`;

    let weekLabel = '';
    if (isCurrentWeek) {
      weekLabel = lang === 'uk'
        ? `Поточний тиждень (${rangeLabel})`
        : lang === 'en'
        ? `Current week (${rangeLabel})`
        : `Текущая неделя (${rangeLabel})`;
    } else if (isPreviousWeek) {
      weekLabel = lang === 'uk'
        ? `Минулий тиждень (${rangeLabel})`
        : lang === 'en'
        ? `Previous week (${rangeLabel})`
        : `Прошлая неделя (${rangeLabel})`;
    } else {
      weekLabel = lang === 'uk'
        ? `Тиждень ${weekNumber} (${rangeLabel})`
        : lang === 'en'
        ? `Week ${weekNumber} (${rangeLabel})`
        : `Неделя ${weekNumber} (${rangeLabel})`;
    }

    const total = allReadings.length;
    const avgSys = Math.round(allReadings.reduce((s, r) => s + r.systolic, 0) / total);
    const avgDia = Math.round(allReadings.reduce((s, r) => s + r.diastolic, 0) / total);
    const avgPulse = Math.round(allReadings.reduce((s, r) => s + r.pulse, 0) / total);

    const morningReadings = allReadings.filter((r) => r.timeOfDay === 'morning');
    const eveningReadings = allReadings.filter((r) => r.timeOfDay === 'evening');

    const morningAvgSys = morningReadings.length
      ? Math.round(morningReadings.reduce((s, r) => s + r.systolic, 0) / morningReadings.length)
      : null;
    const morningAvgDia = morningReadings.length
      ? Math.round(morningReadings.reduce((s, r) => s + r.diastolic, 0) / morningReadings.length)
      : null;

    const eveningAvgSys = eveningReadings.length
      ? Math.round(eveningReadings.reduce((s, r) => s + r.systolic, 0) / eveningReadings.length)
      : null;
    const eveningAvgDia = eveningReadings.length
      ? Math.round(eveningReadings.reduce((s, r) => s + r.diastolic, 0) / eveningReadings.length)
      : null;

    const maxSys = Math.max(...allReadings.map((r) => r.systolic));
    const minSys = Math.min(...allReadings.map((r) => r.systolic));

    let greenCount = 0;
    let yellowCount = 0;
    let redCount = 0;
    let blueCount = 0;

    allReadings.forEach((r) => {
      const cat = classifyBloodPressure(r.systolic, r.diastolic, lang);
      if (cat.color === 'green') greenCount++;
      else if (cat.color === 'yellow') yellowCount++;
      else if (cat.color === 'red') redCount++;
      else if (cat.color === 'blue') blueCount++;
    });

    const normalPercent = Math.round((greenCount / total) * 100);

    let dominantColor: StatusColor = 'green';
    if (redCount > 0) dominantColor = 'red';
    else if (yellowCount > 0) dominantColor = 'yellow';
    else if (blueCount > 0) dominantColor = 'blue';

    const avgCat = classifyBloodPressure(avgSys, avgDia, lang);

    weekGroups.push({
      weekKey,
      weekNumber,
      year,
      startDate: mon,
      endDate: sun,
      weekLabel,
      rangeLabel,
      isCurrentWeek,
      isPreviousWeek,
      readings: allReadings,
      dayGroups: days,
      totalReadings: total,
      avgSys,
      avgDia,
      avgPulse,
      morningAvgSys,
      morningAvgDia,
      eveningAvgSys,
      eveningAvgDia,
      maxSys,
      minSys,
      greenCount,
      yellowCount,
      redCount,
      blueCount,
      normalPercent,
      dominantColor,
      statusBadge: avgCat.badge,
    });
  });

  // Сортування тижнів: від свіжих до старих
  weekGroups.sort((a, b) => b.startDate.getTime() - a.startDate.getTime());

  // Розраховуємо різницю з попереднім хронологічним тижнем
  for (let i = 0; i < weekGroups.length - 1; i++) {
    const current = weekGroups[i];
    const prev = weekGroups[i + 1];
    current.diffFromPrevSys = current.avgSys - prev.avgSys;
    current.diffFromPrevDia = current.avgDia - prev.avgDia;
  }

  return weekGroups;
}
