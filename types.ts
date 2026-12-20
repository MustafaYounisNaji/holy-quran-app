export interface Ayah {
  number: number;
  text: string;
  surah: {
    number: number;
    name: string;
    englishName: string;
  };
  numberInSurah: number;
  juz: number;
  hizbQuarter: number;
}

export interface JuzData {
  number: number;
  ayahs: Ayah[];
}

export interface Reciter {
  identifier: string;
  name: string;
  englishName: string;
  everyayahFolder: string;
  islamicNetworkBitrate?: number;
  tradition?: 'general' | 'shia';
}

export interface Tafsir {
  identifier: string;
  name: string;
  source: 'alquran' | 'spa5k' | 'shia';
  slug?: string;
  altafsirId?: number;
  tradition?: 'general' | 'shia';
}

export enum ViewMode {
  JuzList = 'JuzList',
  Reading = 'Reading',
}

export interface JuzProgress {
  lastIndex: number;
  total: number;
  lastAyahNumber?: number;
  lastSurahName?: string;
  lastNumberInSurah?: number;
  updatedAt?: number;
}

export interface BookmarkEntry {
  id: string;
  juz: number;
  ayahNumber: number;
  numberInSurah: number;
  surahName: string;
  ayahSnippet: string;
  note?: string;
  savedAt: number;
}

export interface ArchivedJuzEntry {
  juz: number;
  archivedAt: number;
  completedAt?: number;
  note?: string;
}

export type CompletionColor = 'emerald' | 'amber' | 'teal' | 'indigo';

export interface AppSettings {
  enableBookmarks: boolean;
  autoSaveLastPosition: boolean;
  enableArchive: boolean;
  autoArchiveOnComplete: boolean;
  enableCompletionColor: boolean;
  completionColor: CompletionColor;
  autoScrollToAyah: boolean;
  showProgressBars: boolean;
}

export interface UserProgress {
  completedJuzs: number[];
  lastReadJuz: number | null;
  juzProgress: { [key: number]: JuzProgress };
  bookmarks: BookmarkEntry[];
  archivedJuzs: ArchivedJuzEntry[];
}

export type RepeatMode = 'none' | 'single' | 'juz';

export interface SignupOnboardingOptions {
  displayName?: string;
  reciterId?: string;
  completionColor?: CompletionColor;
}

export type QuranPageThemeId = 'default' | 'cream' | 'sepia' | 'sage' | 'slate' | 'night';

export interface QuranPageTheme {
  id: QuranPageThemeId;
  label: string;
  swatchHex: string;
  swatchBorderHex: string;
  containerClass: string;
  surahHeaderClass: string;
  ayahHoverClass: string;
  activeAyahClass: string;
  hifzRangeClass: string;
  accentHex?: string;
  bgHex?: string;
  textHex?: string;
  borderHex?: string;
  surahHeaderBgHex?: string;
  surahHeaderTextHex?: string;
  surahHeaderBorderHex?: string;
}

export type QuranFontId =
  | 'amiri-quran'
  | 'scheherazade'
  | 'noto-naskh'
  | 'amiri'
  | 'lateef'
  | 'harmattan';

export interface QuranFontOption {
  id: QuranFontId;
  label: string;
  description: string;
  fontFamily: string;
  lineHeight: number;
  wordSpacing: string;
}

