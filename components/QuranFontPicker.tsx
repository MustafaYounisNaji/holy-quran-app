import React from 'react';
import { Check } from 'lucide-react';
import { QURAN_FONT_OPTIONS } from '../constants';
import { QuranFontId, QuranPageTheme } from '../types';

interface QuranFontPickerProps {
  value: QuranFontId;
  onChange: (id: QuranFontId) => void;
  previewTheme?: QuranPageTheme;
  compact?: boolean;
}

export const QuranFontPicker: React.FC<QuranFontPickerProps> = ({
  value,
  onChange,
  previewTheme,
  compact = false,
}) => {
  if (compact) {
    return (
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as QuranFontId)}
        aria-label="اختيار خط المصحف"
        title="نوع خط المصحف"
        className="bg-transparent text-xs font-bold text-slate-800 dark:text-slate-100 outline-none cursor-pointer pr-1 pl-0.5 py-0.5 max-w-[115px] sm:max-w-[130px]"
      >
        {QURAN_FONT_OPTIONS.map((font) => (
          <option
            key={font.id}
            value={font.id}
            className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
          >
            {font.label}
          </option>
        ))}
      </select>
    );
  }

  return (
    <div
      role="radiogroup"
      aria-label="اختيار نوع خط المصحف"
      className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
    >
      {QURAN_FONT_OPTIONS.map((font) => {
        const selected = font.id === value;
        return (
          <button
            key={font.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(font.id)}
            className={`text-right p-3 rounded-2xl border transition-all cursor-pointer flex flex-col gap-2 ${
              selected
                ? 'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/30 ring-2 ring-emerald-500/30'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-emerald-400/70'
            }`}
          >
            <div className="flex items-start justify-between gap-2 w-full">
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  {font.label}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {font.description}
                </div>
              </div>
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                  selected
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'border-slate-300 dark:border-slate-600 bg-transparent'
                }`}
              >
                {selected && <Check size={12} strokeWidth={3} />}
              </span>
            </div>
            <div
              className="w-full px-3 py-2 rounded-xl border text-center text-lg sm:text-xl overflow-hidden whitespace-nowrap text-ellipsis"
              style={{
                fontFamily: font.fontFamily,
                lineHeight: 1.9,
                wordSpacing: font.wordSpacing,
                backgroundColor: previewTheme?.bgHex ?? '#FFFFFF',
                color: previewTheme?.textHex ?? '#0F172A',
                borderColor: previewTheme?.borderHex ?? '#E2E8F0',
              }}
            >
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </div>
          </button>
        );
      })}
    </div>
  );
};
