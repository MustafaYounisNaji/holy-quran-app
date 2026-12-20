import React from 'react';
import { Check } from 'lucide-react';
import { QURAN_PAGE_THEMES } from '../constants';
import { QuranPageThemeId } from '../types';

interface QuranPageThemePickerProps {
  value: QuranPageThemeId;
  onChange: (id: QuranPageThemeId) => void;
  compact?: boolean;
}

export const QuranPageThemePicker: React.FC<QuranPageThemePickerProps> = ({
  value,
  onChange,
  compact = false,
}) => {
  return (
    <div
      role="radiogroup"
      aria-label="لون خلفية صفحات القرآن"
      className={`flex items-center ${compact ? 'gap-1.5' : 'gap-2 flex-wrap'}`}
    >
      {QURAN_PAGE_THEMES.map((theme) => {
        const selected = theme.id === value;
        const isDarkSwatch = theme.id === 'night';
        return (
          <button
            key={theme.id}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={`خلفية ${theme.label}`}
            title={theme.label}
            onClick={() => onChange(theme.id)}
            className={`${
              compact ? 'w-6 h-6' : 'h-9 px-2.5 gap-1.5'
            } rounded-full border transition-transform flex items-center justify-center shrink-0 cursor-pointer ${
              selected
                ? 'ring-2 ring-emerald-600 ring-offset-1 ring-offset-white dark:ring-offset-slate-900 scale-105'
                : 'hover:scale-105'
            }`}
            style={{
              backgroundColor: theme.swatchHex,
              borderColor: theme.swatchBorderHex,
              color: isDarkSwatch ? '#E8DFCF' : '#1E293B',
            }}
          >
            {selected && <Check size={compact ? 12 : 13} strokeWidth={3} />}
            {!compact && <span className="text-xs font-bold whitespace-nowrap">{theme.label}</span>}
          </button>
        );
      })}
    </div>
  );
};
