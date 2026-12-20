import React, { useState } from 'react';
import {
  X,
  Bookmark,
  Archive,
  Palette,
  Sun,
  Moon,
  Volume2,
  BookOpen,
  RotateCcw,
  Trash2,
  Settings,
  Plus,
  Minus,
  Check,
  AlertTriangle,
} from 'lucide-react';
import {
  AppSettings,
  CompletionColor,
  QuranFontId,
  QuranPageThemeId,
  Reciter,
  Tafsir,
} from '../types';
import { QURAN_FONT_OPTIONS, QURAN_PAGE_THEMES, RECITERS, TAFSIR_OPTIONS } from '../constants';
import { QuranPageThemePicker } from './QuranPageThemePicker';
import { QuranFontPicker } from './QuranFontPicker';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  onResetSettings: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  fontSize: number;
  onChangeFontSize: (val: number) => void;
  tafsirFontSize: number;
  onChangeTafsirFontSize: (val: number) => void;
  quranPageTheme: QuranPageThemeId;
  onChangeQuranPageTheme: (theme: QuranPageThemeId) => void;
  quranFontId: QuranFontId;
  onChangeQuranFontId: (fontId: QuranFontId) => void;
  selectedReciter: Reciter;
  onChangeReciter: (reciterId: string) => void;
  selectedTafsir: Tafsir;
  onChangeTafsir: (tafsirId: string) => void;
  playbackSpeed: number;
  onChangePlaybackSpeed: (speed: number) => void;
  bookmarksCount: number;
  archivedCount: number;
  completedCount: number;
  onClearBookmarks: () => void;
  onClearArchive: () => void;
  onResetAllProgress: () => void;
}

const ToggleSwitch: React.FC<{
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
  icon?: React.ReactNode;
}> = ({ checked, onChange, label, description, icon }) => (
  <div className="flex items-start justify-between gap-4 py-2.5">
    <div className="flex items-start gap-2.5">
      {icon && <span className="mt-0.5 text-emerald-700 dark:text-emerald-400 shrink-0">{icon}</span>}
      <div>
        <div className="text-sm font-bold text-slate-900 dark:text-slate-100">{label}</div>
        {description && (
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">{description}</p>
        )}
      </div>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
        checked ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200 ${
          checked ? '-translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  </div>
);

const COLOR_SWATCHES: {
  id: CompletionColor;
  label: string;
  previewClass: string;
}[] = [
  { id: 'emerald', label: 'زمردي', previewClass: 'bg-emerald-600' },
  { id: 'amber', label: 'ذهبي', previewClass: 'bg-amber-500' },
  { id: 'teal', label: 'فيروزي', previewClass: 'bg-teal-600' },
  { id: 'indigo', label: 'نيلي', previewClass: 'bg-indigo-600' },
];

const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 2];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onResetSettings,
  darkMode,
  onToggleDarkMode,
  fontSize,
  onChangeFontSize,
  tafsirFontSize,
  onChangeTafsirFontSize,
  quranPageTheme,
  onChangeQuranPageTheme,
  quranFontId,
  onChangeQuranFontId,
  selectedReciter,
  onChangeReciter,
  selectedTafsir,
  onChangeTafsir,
  playbackSpeed,
  onChangePlaybackSpeed,
  bookmarksCount,
  archivedCount,
  completedCount,
  onClearBookmarks,
  onClearArchive,
  onResetAllProgress,
}) => {
  const [confirmResetAll, setConfirmResetAll] = useState(false);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[130] bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-modal-title"
        className="w-full max-w-2xl max-h-[90vh] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden text-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-950/40">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300">
              <Settings size={18} />
            </span>
            <div>
              <h2 id="settings-modal-title" className="text-base font-bold text-slate-900 dark:text-slate-100">
                الإعدادات والتخصيص
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                تفعيل أو تعطيل الميزات وضبط تجربة القراءة حسب رغبتك
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-200/70 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
            aria-label="إغلاق الإعدادات"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-grow overflow-y-auto p-5 space-y-6 custom-scrollbar">
          {/* 1. Optional Features (Activated by User Preference) */}
          <section className="space-y-2">
            <h3 className="text-xs font-bold text-emerald-800 dark:text-emerald-400 tracking-wide">
              الميزات الاختيارية (تُفعل حسب الرغبة)
            </h3>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 divide-y divide-slate-200/80 dark:divide-slate-700/70">
              <div>
                <ToggleSwitch
                  checked={settings.enableBookmarks}
                  onChange={(val) => onUpdateSettings({ enableBookmarks: val })}
                  icon={<Bookmark size={17} />}
                  label="خاصية خزن الوصول (علامات الوقوف)"
                  description="حفظ الآية التي وصلت إليها للرجوع إلى نفس الموضع بدقة بعد يوم أو عدة أيام."
                />
                {settings.enableBookmarks && (
                  <div className="mr-6 pr-3 pb-2 border-r-2 border-emerald-300 dark:border-emerald-700">
                    <ToggleSwitch
                      checked={settings.autoSaveLastPosition}
                      onChange={(val) => onUpdateSettings({ autoSaveLastPosition: val })}
                      label="الحفظ التلقائي لآخر آية مقروءة"
                      description="تحديث نقطة متابعة القراءة تلقائياً عند التلاوة أو الضغط على أي آية."
                    />
                  </div>
                )}
              </div>

              <div>
                <ToggleSwitch
                  checked={settings.enableArchive}
                  onChange={(val) => onUpdateSettings({ enableArchive: val })}
                  icon={<Archive size={17} />}
                  label="خاصية الأرشفة"
                  description="إتاحة نقل الأجزاء المكتملة أو المختارة إلى الأرشيف مع إمكانية استعادتها في أي وقت."
                />
                {settings.enableArchive && (
                  <div className="mr-6 pr-3 pb-2 border-r-2 border-emerald-300 dark:border-emerald-700">
                    <ToggleSwitch
                      checked={settings.autoArchiveOnComplete}
                      onChange={(val) => onUpdateSettings({ autoArchiveOnComplete: val })}
                      label="أرشفة الجزء تلقائياً عند إكماله"
                      description="عند تحديد الجزء كمكتمل يتم نقله تلقائياً إلى قسم الأرشيف."
                    />
                  </div>
                )}
              </div>

              <div>
                <ToggleSwitch
                  checked={settings.enableCompletionColor}
                  onChange={(val) => onUpdateSettings({ enableCompletionColor: val })}
                  icon={<Palette size={17} />}
                  label="تلوين الجزء عند إكماله"
                  description="تمييز بطاقة الجزء المكتمل بلون خاص في قائمة الأجزاء."
                />
                {settings.enableCompletionColor && (
                  <div className="mr-6 pr-3 pt-1 pb-2 border-r-2 border-emerald-300 dark:border-emerald-700 space-y-2">
                    <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
                      لون تمييز الجزء المكتمل:
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {COLOR_SWATCHES.map((swatch) => {
                        const selected = settings.completionColor === swatch.id;
                        return (
                          <button
                            key={swatch.id}
                            type="button"
                            onClick={() => onUpdateSettings({ completionColor: swatch.id })}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors ${
                              selected
                                ? 'border-slate-900 dark:border-white bg-white dark:bg-slate-900 shadow-xs text-slate-900 dark:text-white'
                                : 'border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-900/60 text-slate-600 dark:text-slate-300 hover:bg-white'
                            }`}
                          >
                            <span
                              className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-white ${swatch.previewClass}`}
                            >
                              {selected && <Check size={10} />}
                            </span>
                            <span>{swatch.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* 2. Reading & Appearance */}
          <section className="space-y-2">
            <h3 className="text-xs font-bold text-emerald-800 dark:text-emerald-400 tracking-wide">
              إعدادات القراءة والمظهر
            </h3>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 divide-y divide-slate-200/80 dark:divide-slate-700/70">
              <ToggleSwitch
                checked={darkMode}
                onChange={onToggleDarkMode}
                icon={darkMode ? <Moon size={17} /> : <Sun size={17} />}
                label="الوضع الليلي (المظلم)"
                description="مريح للقراءة في الإضاءة المنخفضة."
              />

              <ToggleSwitch
                checked={settings.showProgressBars}
                onChange={(val) => onUpdateSettings({ showProgressBars: val })}
                icon={<BookOpen size={17} />}
                label="إظهار نسبة التقدم على بطاقات الأجزاء"
                description="عرض حلقة التقدم والنسبة المئوية لكل جزء في القائمة الرئيسية."
              />

              <ToggleSwitch
                checked={settings.autoScrollToAyah}
                onChange={(val) => onUpdateSettings({ autoScrollToAyah: val })}
                label="التمرير التلقائي للآية أثناء التلاوة"
                description="الانتقال التلقائي بالصفحة لملاحقة الآية التي يتلوها القارئ."
              />

              <div className="py-3 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900 dark:text-slate-100">حجم خط المصحف</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onChangeFontSize(Math.max(18, fontSize - 2))}
                      className="p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100"
                      aria-label="تصغير خط المصحف"
                    >
                      <Minus size={13} />
                    </button>
                    <span className="text-xs font-bold tabular-nums min-w-[2.5rem] text-center">
                      {fontSize}px
                    </span>
                    <button
                      type="button"
                      onClick={() => onChangeFontSize(Math.min(64, fontSize + 2))}
                      className="p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100"
                      aria-label="تكبير خط المصحف"
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                </div>
                <input
                  type="range"
                  min={18}
                  max={64}
                  step={2}
                  value={fontSize}
                  onChange={(e) => onChangeFontSize(Number(e.target.value))}
                  aria-label="شريط حجم خط المصحف"
                  className="w-full accent-emerald-700 cursor-pointer"
                />
                {(() => {
                  const activeTheme =
                    QURAN_PAGE_THEMES.find((t) => t.id === quranPageTheme) || QURAN_PAGE_THEMES[0];
                  const activeFont =
                    QURAN_FONT_OPTIONS.find((f) => f.id === quranFontId) || QURAN_FONT_OPTIONS[0];
                  return (
                    <div
                      className="p-3 rounded-xl border quran-text text-center transition-colors"
                      style={{
                        fontSize: `${Math.min(fontSize, 40)}px`,
                        fontFamily: activeFont.fontFamily,
                        lineHeight: 1.9,
                        wordSpacing: activeFont.wordSpacing,
                        backgroundColor: activeTheme.bgHex ?? '#FFFFFF',
                        color: activeTheme.textHex ?? '#0F172A',
                        borderColor: activeTheme.borderHex ?? '#E2E8F0',
                      }}
                    >
                      بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                    </div>
                  );
                })()}
              </div>

              <div className="py-3 space-y-2.5">
                <div>
                  <span className="text-sm font-bold text-slate-900 dark:text-slate-100 block">
                    نوع خط المصحف
                  </span>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    اختر الخط الأنسب والأكثر راحة لعينك أثناء القراءة.
                  </p>
                </div>
                <QuranFontPicker
                  value={quranFontId}
                  onChange={onChangeQuranFontId}
                  previewTheme={
                    QURAN_PAGE_THEMES.find((t) => t.id === quranPageTheme) || QURAN_PAGE_THEMES[0]
                  }
                />
              </div>

              <div className="py-3 space-y-2.5">
                <div>
                  <span className="text-sm font-bold text-slate-900 dark:text-slate-100 block">
                    خلفية صفحات القرآن
                  </span>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    تغيير لون خلفية صفحة القراءة فقط بألوان هادئة ومريحة للعين.
                  </p>
                </div>
                <QuranPageThemePicker
                  value={quranPageTheme}
                  onChange={onChangeQuranPageTheme}
                />
              </div>

              <div className="py-3 flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900 dark:text-slate-100">حجم خط التفسير</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onChangeTafsirFontSize(Math.max(13, tafsirFontSize - 1))}
                    className="p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100"
                    aria-label="تصغير خط التفسير"
                  >
                    <Minus size={13} />
                  </button>
                  <span className="text-xs font-bold tabular-nums min-w-[2.5rem] text-center">
                    {tafsirFontSize}px
                  </span>
                  <button
                    type="button"
                    onClick={() => onChangeTafsirFontSize(Math.min(34, tafsirFontSize + 1))}
                    className="p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100"
                    aria-label="تكبير خط التفسير"
                  >
                    <Plus size={13} />
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* 3. Audio & Tafsir Defaults */}
          <section className="space-y-2">
            <h3 className="text-xs font-bold text-emerald-800 dark:text-emerald-400 tracking-wide">
              التلاوة والتفسير الافتراضي
            </h3>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label
                    htmlFor="settings-reciter"
                    className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5"
                  >
                    <Volume2 size={14} /> القارئ المفضل
                  </label>
                  <select
                    id="settings-reciter"
                    value={selectedReciter.identifier}
                    onChange={(e) => onChangeReciter(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  >
                    {RECITERS.map((r) => (
                      <option key={r.identifier} value={r.identifier}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="settings-tafsir"
                    className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5"
                  >
                    <BookOpen size={14} /> التفسير المفضل
                  </label>
                  <select
                    id="settings-tafsir"
                    value={selectedTafsir.identifier}
                    onChange={(e) => onChangeTafsir(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  >
                    <optgroup label="التفاسير العامة">
                      {TAFSIR_OPTIONS.filter((t) => t.tradition !== 'shia').map((t) => (
                        <option key={t.identifier} value={t.identifier}>
                          {t.name}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="تفاسير مدرسة أهل البيت (ع)">
                      {TAFSIR_OPTIONS.filter((t) => t.tradition === 'shia').map((t) => (
                        <option key={t.identifier} value={t.identifier}>
                          {t.name}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                  سرعة التلاوة
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {SPEED_OPTIONS.map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => onChangePlaybackSpeed(sp)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border tabular-nums transition-colors ${
                        playbackSpeed === sp
                          ? 'bg-emerald-700 text-white border-emerald-700'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {sp}x
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 4. Data Management */}
          <section className="space-y-2">
            <h3 className="text-xs font-bold text-emerald-800 dark:text-emerald-400 tracking-wide">
              السجل وإدارة البيانات
            </h3>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  <div className="text-base font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    {completedCount} / 30
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">أجزاء مكتملة</div>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  <div className="text-base font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                    {bookmarksCount}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">علامات وصول</div>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  <div className="text-base font-bold text-slate-700 dark:text-slate-300 tabular-nums">
                    {archivedCount}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">أجزاء مؤرشفة</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={onResetSettings}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
                >
                  <RotateCcw size={13} /> استعادة الإعدادات الافتراضية
                </button>

                {bookmarksCount > 0 && (
                  <button
                    type="button"
                    onClick={onClearBookmarks}
                    className="px-3 py-2 rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50 dark:bg-amber-950/30 hover:bg-amber-100 text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5"
                  >
                    <Trash2 size={13} /> مسح علامات الوصول
                  </button>
                )}

                {archivedCount > 0 && (
                  <button
                    type="button"
                    onClick={onClearArchive}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
                  >
                    <Archive size={13} /> إفراغ الأرشيف
                  </button>
                )}

                {!confirmResetAll ? (
                  <button
                    type="button"
                    onClick={() => setConfirmResetAll(true)}
                    className="px-3 py-2 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 hover:bg-red-100 text-xs font-bold text-red-700 dark:text-red-300 flex items-center gap-1.5"
                  >
                    <Trash2 size={13} /> تصفير كافة السجلات
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onResetAllProgress();
                        setConfirmResetAll(false);
                      }}
                      className="px-3 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1.5"
                    >
                      <AlertTriangle size={13} /> تأكيد التصفير النهائي
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmResetAll(false)}
                      className="px-2.5 py-2 rounded-xl bg-slate-200 dark:bg-slate-700 text-xs font-bold"
                    >
                      إلغاء
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 flex justify-end bg-slate-50/70 dark:bg-slate-950/40">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors"
          >
            تم
          </button>
        </div>
      </div>
    </div>
  );
};
