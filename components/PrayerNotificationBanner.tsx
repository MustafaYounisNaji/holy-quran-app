import React from 'react';
import { Bell, Play, Square, Volume1, Volume2, VolumeX, X } from 'lucide-react';
import { PrayerTimeEntry, WaqfAuthority } from '../services/prayerTimesService';

interface PrayerNotificationBannerProps {
  prayer: PrayerTimeEntry | null;
  locationName: string;
  waqf: WaqfAuthority;
  volume: number;
  isPlaying: boolean;
  autoplayBlocked: boolean;
  onChangeVolume: (next: number) => void;
  onPlayTakbir: () => void;
  onStopTakbir: () => void;
  onDismiss: () => void;
}

export const PrayerNotificationBanner: React.FC<PrayerNotificationBannerProps> = ({
  prayer,
  locationName,
  waqf,
  volume,
  isPlaying,
  autoplayBlocked,
  onChangeVolume,
  onPlayTakbir,
  onStopTakbir,
  onDismiss,
}) => {
  if (!prayer) return null;

  const volumePercent = Math.round(volume * 100);
  const waqfLabel = waqf === 'shia' ? 'الوقف الشيعي' : 'الوقف السني';

  const VolumeIcon = volumePercent === 0 ? VolumeX : volumePercent < 50 ? Volume1 : Volume2;

  return (
    <div
      dir="rtl"
      role="alert"
      aria-live="assertive"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:bottom-5 sm:w-[360px] z-[160] rounded-2xl bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700 shadow-2xl p-4 space-y-3 text-slate-900 dark:text-slate-100"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
            <Bell size={19} />
          </div>
          <div className="space-y-0.5">
            <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
              الله أكبر · الله أكبر
            </p>
            <h3 className="text-sm sm:text-base font-bold leading-snug">
              حان الآن وقت صلاة {prayer.label}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {prayer.time12} · {locationName} · {waqfLabel}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          aria-label="إغلاق إشعار الصلاة"
        >
          <X size={16} />
        </button>
      </div>

      {/* Live volume slider */}
      <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80">
        <button
          type="button"
          onClick={() => onChangeVolume(volumePercent > 0 ? 0 : 0.7)}
          className="text-emerald-700 dark:text-emerald-400 hover:opacity-80 shrink-0"
          aria-label={volumePercent > 0 ? 'كتم صوت التكبير' : 'إعادة الصوت'}
          title={volumePercent > 0 ? 'كتم' : 'إعادة الصوت'}
        >
          <VolumeIcon size={17} />
        </button>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={volumePercent}
          onChange={(e) => onChangeVolume(Number(e.target.value) / 100)}
          aria-label="مستوى صوت التكبير"
          className="flex-1 h-1.5 accent-emerald-700 dark:accent-emerald-500 cursor-pointer"
        />
        <span className="text-xs font-bold tabular-nums min-w-[2.5rem] text-left text-slate-700 dark:text-slate-300">
          {volumePercent}%
        </span>
      </div>

      <div className="flex items-center gap-2">
        {isPlaying ? (
          <button
            type="button"
            onClick={onStopTakbir}
            className="flex-1 py-2 px-3 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-opacity"
          >
            <Square size={13} fill="currentColor" />
            <span>إيقاف التكبير</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onPlayTakbir}
            disabled={volumePercent === 0}
            className="flex-1 py-2 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <Play size={13} fill="currentColor" />
            <span>{autoplayBlocked ? 'اضغط لتشغيل التكبير' : 'إعادة تشغيل التكبير'}</span>
          </button>
        )}
        <button
          type="button"
          onClick={onDismiss}
          className="py-2 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          حسناً
        </button>
      </div>
    </div>
  );
};
