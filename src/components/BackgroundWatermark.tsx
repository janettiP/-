import React from 'react';
import { BackgroundTheme, ThemeMode } from '../types';

interface BackgroundWatermarkProps {
  themeMode: ThemeMode;
  backgroundTheme: BackgroundTheme;
}

export const BackgroundWatermark: React.FC<BackgroundWatermarkProps> = ({
  themeMode,
  backgroundTheme,
}) => {
  const isDark = themeMode === 'dark';

  // Цвет акцента для графики знака давления в зависимости от фона
  const getAccentColor = () => {
    switch (backgroundTheme) {
      case 'orange':
        return isDark ? '#fb923c' : '#ea580c';
      case 'purple':
        return isDark ? '#c084fc' : '#9333ea';
      case 'emerald':
        return isDark ? '#34d399' : '#059669';
      case 'ruby':
        return isDark ? '#fb7185' : '#e11d48';
      case 'white':
        return isDark ? '#94a3b8' : '#64748b';
      case 'blue':
      default:
        return isDark ? '#38bdf8' : '#0284c7';
    }
  };

  const accent = getAccentColor();

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none transition-colors duration-500"
      aria-hidden="true"
    >
      {/* Нижний водяной знак давления и тонометра */}
      <div
        className={`absolute -bottom-10 left-1/2 -translate-x-1/2 w-full max-w-4xl flex justify-center items-end ${
          isDark ? 'opacity-[0.06]' : 'opacity-[0.09]'
        } transition-opacity duration-300`}
      >
        <svg
          viewBox="0 0 1000 420"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-auto max-h-[380px]"
        >
          {/* Фон кардиограммы (ЭКГ) */}
          <path
            d="M 20 280 L 180 280 L 210 240 L 230 330 L 260 170 L 290 350 L 320 280 L 460 280 L 480 255 L 500 305 L 520 280 L 680 280 L 710 210 L 740 340 L 770 190 L 800 320 L 830 280 L 980 280"
            stroke={accent}
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Большой манометр тонометра (круглый циферблат) */}
          <g transform="translate(500, 210)">
            {/* Внешний обод манометра */}
            <circle cx="0" cy="0" r="150" stroke={accent} strokeWidth="12" fill="none" />
            <circle cx="0" cy="0" r="132" stroke={accent} strokeWidth="3" strokeDasharray="6 6" fill="none" />

            {/* Засечки шкалы давления (0 - 300 мм рт. ст.) */}
            {[...Array(25)].map((_, i) => {
              const angle = -140 + i * 11.66;
              const rad = (angle * Math.PI) / 180;
              const x1 = Math.cos(rad) * 115;
              const y1 = Math.sin(rad) * 115;
              const x2 = Math.cos(rad) * (i % 2 === 0 ? 130 : 122);
              const y2 = Math.sin(rad) * (i % 2 === 0 ? 130 : 122);
              return (
                <line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={accent}
                  strokeWidth={i % 2 === 0 ? '4' : '2'}
                  strokeLinecap="round"
                />
              );
            })}

            {/* Стрелка манометра (указывает на оптимальные 120 мм рт. ст.) */}
            <line
              x1="0"
              y1="0"
              x2="-25"
              y2="-90"
              stroke={accent}
              strokeWidth="7"
              strokeLinecap="round"
            />
            {/* Центр стрелки */}
            <circle cx="0" cy="0" r="16" fill={accent} />
            <circle cx="0" cy="0" r="7" fill={isDark ? '#0f172a' : '#ffffff'} />

            {/* Надпись шкалы mmHg и Сердце по центру */}
            <text
              x="0"
              y="55"
              textAnchor="middle"
              fill={accent}
              fontSize="18"
              fontWeight="900"
              letterSpacing="2"
            >
              mmHg • АД
            </text>
            <text
              x="0"
              y="80"
              textAnchor="middle"
              fill={accent}
              fontSize="13"
              fontWeight="700"
            >
              120 / 80
            </text>
          </g>

          {/* Манжета и нагнетательная груша тонометра */}
          <g transform="translate(180, 240)">
            {/* Манжета на руку */}
            <rect
              x="-110"
              y="-70"
              width="180"
              height="140"
              rx="24"
              stroke={accent}
              strokeWidth="8"
              fill="none"
            />
            <path
              d="M -110 -20 L 70 -20 M -110 30 L 70 30"
              stroke={accent}
              strokeWidth="4"
              strokeDasharray="8 8"
            />
            {/* Трубка */}
            <path
              d="M 70 0 C 130 0, 150 40, 220 30"
              stroke={accent}
              strokeWidth="7"
              strokeLinecap="round"
              fill="none"
            />
          </g>

          {/* Сердце с пульсом справа */}
          <g transform="translate(820, 180) scale(1.4)">
            <path
              d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
              stroke={accent}
              strokeWidth="3"
              fill="none"
            />
            <path
              d="M 5 8.5 L 9 8.5 L 10.5 5.5 L 13.5 12 L 15 8.5 L 19 8.5"
              stroke={accent}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </svg>
      </div>
    </div>
  );
};
