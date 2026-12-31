import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Headphones,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  Play,
  Pause,
  Square,
  Plus,
  Minus,
  CheckCircle2,
  RotateCcw,
  Repeat,
  Repeat1,
  Sun,
  Moon,
  X,
  Search as SearchIcon,
  Clock,
  Sparkles,
  Mic,
  MicOff,
  FastForward,
  Target,
  User,
  PlayCircle,
  AlertCircle,
  Type as TypeIcon,
  Trash2,
  Send,
  LayoutGrid,
  Loader2,
  Eye,
  EyeOff,
  Infinity as InfinityIcon,
  Timer,
  SkipForward,
  Bookmark,
  BookmarkCheck,
  Archive,
  ArchiveRestore,
  Settings,
  Users,
  LogIn,
  BookOpen,
} from 'lucide-react';
import {
  onAuthStateChanged,
  setPersistence,
  signInWithPopup,
  signOut,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  auth,
  authPersistenceLocal,
  authPersistenceSession,
  googleProvider,
} from './firebase';
import {
  JUZ_NUMBERS,
  QURAN_FONT_OPTIONS,
  QURAN_PAGE_THEMES,
  RECITERS,
  TAFSIR_OPTIONS,
} from './constants';
import {
  ViewMode,
  JuzData,
  Reciter,
  Tafsir,
  Ayah,
  UserProgress,
  RepeatMode,
  AppSettings,
  CompletionColor,
  BookmarkEntry,
  SignupOnboardingOptions,
  QuranPageThemeId,
  QuranFontId,
} from './types';
import { SettingsModal } from './components/SettingsModal';
import { AccountModal } from './components/AccountModal';
import { AuthPage } from './components/AuthPage';
import { LandingPage } from './components/LandingPage';
import { BrandLogo } from './components/BrandLogo';
import { PWAInstallButton } from './components/PWAInstallButton';
import { PrayerTimesModal } from './components/PrayerTimesModal';
import { PrayerNotificationBanner } from './components/PrayerNotificationBanner';
import { QuranPageThemePicker } from './components/QuranPageThemePicker';
import { QuranFontPicker } from './components/QuranFontPicker';
import {
  PrayerPrefs,
  PrayerTimeEntry,
  applyPrayerOffsets,
  fetchPrayerTimes,
  getPrayerDateKey,
  hasNotifiedPrayer,
  loadPrayerPrefs,
  markPrayerNotified,
  savePrayerPrefs,
} from './services/prayerTimesService';
import {
  playTakbir,
  setTakbirVolume,
  showBrowserPrayerNotification,
  stopTakbir,
  subscribeTakbirPlayback,
  unlockTakbirAudio,
} from './services/takbirAudioService';
import {
  GaplessQuranPlayer,
  getCachedTrimmedAyah,
  prepareTrimmedAyah,
  supportsGaplessWebAudio,
  unlockGaplessAudio,
} from './services/gaplessAudioService';
import {
  fetchJuz,
  fetchAyahTafsirPage,
  getAudioUrls,
  searchQuran,
  SearchResult,
  normalizeArabic,
  fetchAyahByReference,
  prefetchSearchIndex,
  searchSurahs,
} from './services/quranService';
import { SURAHS } from './data/surahs';
import {
  clearAllCloudBookmarks,
  clearCloudTracker,
  createDefaultBundle,
  createEmptyProgress,
  DEFAULT_APP_SETTINGS,
  deleteCloudBookmark,
  deleteLocalScopedBundle,
  loadCloudUserBundle,
  loadLocalProfilesRegistry,
  loadLocalScopedBundle,
  LocalProfile,
  resetAllCloudUserProgress,
  saveCloudBookmark,
  saveCloudPreferences,
  saveLocalProfilesRegistry,
  saveLocalScopedBundle,
  ScopedUserBundle,
  upsertCloudJuzState,
} from './services/userStorageService';

const SIDEBAR_WIDTH_KEY = 'quran_sidebar_width';
const REMEMBER_SESSION_KEY = 'quran_remembered_session_v1';
const DEFAULT_SETTINGS = DEFAULT_APP_SETTINGS;

const COMPLETION_PALETTES: Record<
  CompletionColor,
  {
    card: string;
    badge: string;
    iconBg: string;
    ringStroke: string;
    numberText: string;
  }
> = {
  emerald: {
    card: 'bg-emerald-50/85 dark:bg-emerald-950/35 border-emerald-400 dark:border-emerald-700 hover:border-emerald-600 dark:hover:border-emerald-500',
    badge: 'text-emerald-700 dark:text-emerald-400',
    iconBg: 'text-emerald-700/25 dark:text-emerald-400/25',
    ringStroke: 'stroke-emerald-600 dark:stroke-emerald-400',
    numberText: 'text-emerald-900 dark:text-emerald-200',
  },
  amber: {
    card: 'bg-amber-50/90 dark:bg-amber-950/30 border-amber-400 dark:border-amber-700 hover:border-amber-600 dark:hover:border-amber-500',
    badge: 'text-amber-700 dark:text-amber-400',
    iconBg: 'text-amber-500/25 dark:text-amber-400/25',
    ringStroke: 'stroke-amber-500 dark:stroke-amber-400',
    numberText: 'text-amber-900 dark:text-amber-200',
  },
  teal: {
    card: 'bg-teal-50/90 dark:bg-teal-950/35 border-teal-400 dark:border-teal-700 hover:border-teal-600 dark:hover:border-teal-500',
    badge: 'text-teal-700 dark:text-teal-400',
    iconBg: 'text-teal-600/25 dark:text-teal-400/25',
    ringStroke: 'stroke-teal-600 dark:stroke-teal-400',
    numberText: 'text-teal-900 dark:text-teal-200',
  },
  indigo: {
    card: 'bg-indigo-50/90 dark:bg-indigo-950/35 border-indigo-400 dark:border-indigo-700 hover:border-indigo-600 dark:hover:border-indigo-500',
    badge: 'text-indigo-700 dark:text-indigo-400',
    iconBg: 'text-indigo-600/25 dark:text-indigo-400/25',
    ringStroke: 'stroke-indigo-600 dark:stroke-indigo-400',
    numberText: 'text-indigo-900 dark:text-indigo-200',
  },
};

function formatArabicRelativeTime(timestamp?: number): string {
  if (!timestamp) return '';
  const diffMs = Date.now() - timestamp;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 2) return 'الآن';
  if (mins < 60) return `منذ ${mins} د`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `منذ ${hours} س`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'أمس';
  if (days === 2) return 'منذ يومين';
  if (days <= 10) return `منذ ${days} أيام`;
  return new Date(timestamp).toLocaleDateString('ar-EG', {
    day: 'numeric',
    month: 'short',
  });
}

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

const RubElHizbIcon: React.FC<{
  className?: string;
  number: number;
  isCompleted: boolean;
  progress: number;
  showRing?: boolean;
  useCompletionColor?: boolean;
  completionColor?: CompletionColor;
}> = ({
  className = '',
  number,
  isCompleted,
  progress,
  showRing = true,
  useCompletionColor = true,
  completionColor = 'emerald',
}) => {
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, progress));
  const offset = circumference - (clamped / 100) * circumference;
  const palette = COMPLETION_PALETTES[completionColor];
  const colorizeCompleted = isCompleted && useCompletionColor;

  return (
    <div className={`juz-icon-container shrink-0 ${className}`}>
      <svg
        viewBox="0 0 100 100"
        className={`juz-icon-bg ${
          colorizeCompleted ? palette.iconBg : 'text-slate-200 dark:text-slate-800'
        }`}
        aria-hidden="true"
      >
        <path d="M50 0 L64.6 14.6 L85.4 14.6 L85.4 35.4 L100 50 L85.4 64.6 L85.4 85.4 L64.6 85.4 L50 100 L35.4 85.4 L14.6 85.4 L14.6 64.6 L0 50 L14.6 35.4 L14.6 14.6 L35.4 14.6 Z" />
      </svg>
      {showRing && (
        <svg className="progress-ring" viewBox="0 0 100 100" aria-hidden="true">
          <circle
            className="progress-ring__circle stroke-slate-200 dark:stroke-slate-800"
            strokeWidth="6"
            fill="transparent"
            r={radius}
            cx="50"
            cy="50"
          />
          <circle
            className={`progress-ring__circle ${
              colorizeCompleted ? palette.ringStroke : 'stroke-emerald-500'
            }`}
            strokeWidth="6"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            fill="transparent"
            r={radius}
            cx="50"
            cy="50"
          />
        </svg>
      )}
      <span
        className={`juz-number-text ${
          colorizeCompleted ? palette.numberText : 'text-slate-800 dark:text-slate-200'
        }`}
      >
        {number}
      </span>
    </div>
  );
};

const HighlightedText: React.FC<{ text: string; term: string }> = ({ text, term }) => {
  if (!term) return <>{text}</>;
  const normalizedTerm = normalizeArabic(term);
  if (!normalizedTerm) return <>{text}</>;
  const tokens = normalizedTerm.split(' ').filter((t) => t.length >= 2);
  if (tokens.length === 0) return <>{text}</>;
  const words = text.split(' ');
  return (
    <>
      {words.map((word, i) => {
        const normalizedWord = normalizeArabic(word);
        const isMatch = tokens.some((tok) => normalizedWord.includes(tok));
        return (
          <span key={i} className={isMatch ? 'bg-amber-200 dark:bg-amber-600/50 rounded px-0.5' : ''}>
            {word}
            {i < words.length - 1 ? ' ' : ''}
          </span>
        );
      })}
    </>
  );
};

const App: React.FC = () => {
  const initialRegistryRef = useRef(loadLocalProfilesRegistry());
  const initialScopeKey = `local_${initialRegistryRef.current.activeProfileId}`;
  const initialBundleRef = useRef<ScopedUserBundle>(loadLocalScopedBundle(initialScopeKey));

  const [localProfiles, setLocalProfiles] = useState<LocalProfile[]>(
    initialRegistryRef.current.profiles
  );
  const [activeLocalProfileId, setActiveLocalProfileId] = useState<string>(
    initialRegistryRef.current.activeProfileId
  );
  const activeLocalProfileIdRef = useRef<string>(initialRegistryRef.current.activeProfileId);

  const [authUser, setAuthUser] = useState<FirebaseUser | null>(null);
  const [cloudDisplayName, setCloudDisplayName] = useState<string>('');
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [showLandingPage, setShowLandingPage] = useState<boolean>(() => {
    try {
      return !localStorage.getItem(REMEMBER_SESSION_KEY);
    } catch {
      return true;
    }
  });
  const [showAuthPage, setShowAuthPage] = useState(false);
  const [hasEnteredAppAsGuest, setHasEnteredAppAsGuest] = useState<boolean>(() => {
    try {
      return localStorage.getItem(REMEMBER_SESSION_KEY) === 'guest';
    } catch {
      return false;
    }
  });
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [showPrayerTimes, setShowPrayerTimes] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const headerSearchInputRef = useRef<HTMLInputElement | null>(null);
  const [quranPageTheme, setQuranPageTheme] = useState<QuranPageThemeId>(() => {
    try {
      const saved = localStorage.getItem('quran_page_theme_v1');
      if (QURAN_PAGE_THEMES.some((t) => t.id === saved)) {
        return saved as QuranPageThemeId;
      }
    } catch {
      // Ignore storage access errors
    }
    return 'default';
  });
  useEffect(() => {
    try {
      localStorage.setItem('quran_page_theme_v1', quranPageTheme);
    } catch {
      // Ignore storage write errors
    }
  }, [quranPageTheme]);
  const activeQuranPageTheme =
    QURAN_PAGE_THEMES.find((t) => t.id === quranPageTheme) || QURAN_PAGE_THEMES[0];
  const [quranFontId, setQuranFontId] = useState<QuranFontId>(() => {
    try {
      const saved = localStorage.getItem('quran_font_family_v1');
      if (QURAN_FONT_OPTIONS.some((f) => f.id === saved)) {
        return saved as QuranFontId;
      }
    } catch {
      // Ignore storage access errors
    }
    return 'amiri-quran';
  });
  const activeQuranFont =
    QURAN_FONT_OPTIONS.find((f) => f.id === quranFontId) || QURAN_FONT_OPTIONS[0];
  useEffect(() => {
    try {
      localStorage.setItem('quran_font_family_v1', quranFontId);
    } catch {
      // Ignore storage write errors
    }
    const root = document.documentElement;
    root.style.setProperty('--quran-font-family', activeQuranFont.fontFamily);
    root.style.setProperty('--quran-line-height', String(activeQuranFont.lineHeight));
    root.style.setProperty('--quran-word-spacing', activeQuranFont.wordSpacing);
  }, [quranFontId, activeQuranFont]);
  const [prayerPrefs, setPrayerPrefs] = useState<PrayerPrefs>(() => loadPrayerPrefs());
  const [activePrayerAlert, setActivePrayerAlert] = useState<PrayerTimeEntry | null>(null);
  const [takbirPlaying, setTakbirPlaying] = useState(false);
  const [takbirAutoplayBlocked, setTakbirAutoplayBlocked] = useState(false);
  const prayerPrefsRef = useRef<PrayerPrefs>(prayerPrefs);
  useEffect(() => {
    prayerPrefsRef.current = prayerPrefs;
    savePrayerPrefs(prayerPrefs);
    setTakbirVolume(prayerPrefs.takbirVolume);
  }, [prayerPrefs]);
  useEffect(() => subscribeTakbirPlayback(setTakbirPlaying), []);
  const pendingSignupRef = useRef<SignupOnboardingOptions | null>(null);
  const loadedScopeRef = useRef<string>(initialScopeKey);
  const lastCloudPrefsHashRef = useRef<string>('');
  const lastSyncedAyahRef = useRef<number | null>(null);

  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.JuzList);
  const [selectedJuz, setSelectedJuz] = useState<number | null>(null);
  const [juzData, setJuzData] = useState<JuzData | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedReciter, setSelectedReciter] = useState<Reciter>(() => {
    const savedId = initialBundleRef.current.reciterId;
    return RECITERS.find((r) => r.identifier === savedId) || RECITERS[0];
  });

  const [selectedTafsir, setSelectedTafsir] = useState<Tafsir>(() => {
    const savedId = initialBundleRef.current.tafsirId;
    return TAFSIR_OPTIONS.find((t) => t.identifier === savedId) || TAFSIR_OPTIONS[0];
  });

  const [activeAyah, setActiveAyah] = useState<Ayah | null>(null);
  const [tafsirCache, setTafsirCache] = useState<Record<string, string>>({});
  const [tafsirMetaCache, setTafsirMetaCache] = useState<
    Record<string, { page: number; totalPages: number }>
  >({});
  const [tafsirLoading, setTafsirLoading] = useState(false);
  const [tafsirLoadingMore, setTafsirLoadingMore] = useState(false);
  const [tafsirError, setTafsirError] = useState<string | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const [activePattern, setActivePattern] = useState<'listening' | 'memorization'>('listening');
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('juz');
  const [rangeStart, setRangeStart] = useState<number | null>(null);
  const [rangeEnd, setRangeEnd] = useState<number | null>(null);
  const [ayahRepeatCount, setAyahRepeatCount] = useState(3);
  const [currentAyahIteration, setCurrentAyahIteration] = useState(1);
  const [rangeRepeatCount, setRangeRepeatCount] = useState(3); // 0 = infinite loop
  const [currentIteration, setCurrentIteration] = useState(1);
  const [pauseBetweenSeconds, setPauseBetweenSeconds] = useState(0);
  const [echoRemaining, setEchoRemaining] = useState<number | null>(null);
  const [hideTextForTesting, setHideTextForTesting] = useState(false);
  const [revealedAyahs, setRevealedAyahs] = useState<number[]>([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [totalSearchMatches, setTotalSearchMatches] = useState(0);
  const [searchHistory, setSearchHistory] = useState<string[]>(
    () => initialBundleRef.current.searchHistory
  );
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [highlightTerm, setHighlightTerm] = useState('');
  const [focusedAyahNumber, setFocusedAyahNumber] = useState<number | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(
    () => initialBundleRef.current.playbackSpeed
  );

  // Tadabbur Assistant drawer state
  const [showAssistant, setShowAssistant] = useState(false);
  const [assistantMessages, setAssistantMessages] = useState<ChatMessage[]>([]);
  const [assistantInput, setAssistantInput] = useState('');
  const [assistantLoading, setAssistantLoading] = useState(false);
  const [assistantError, setAssistantError] = useState<string | null>(null);
  const [isDictating, setIsDictating] = useState(false);
  const recognitionRef = useRef<any>(null);

  const audioPairRef = useRef<[HTMLAudioElement, HTMLAudioElement] | null>(null);
  if (!audioPairRef.current) {
    const a0 = new Audio();
    const a1 = new Audio();
    a0.preload = 'auto';
    a1.preload = 'auto';
    a0.setAttribute('playsinline', 'true');
    a0.setAttribute('webkit-playsinline', 'true');
    a1.setAttribute('playsinline', 'true');
    a1.setAttribute('webkit-playsinline', 'true');
    audioPairRef.current = [a0, a1];
  }
  const activeSlotRef = useRef<0 | 1>(0);
  const playPromiseRef = useRef<Promise<void> | null>(null);
  const activeMetaRef = useRef<{
    urls: string[];
    index: number;
    ayahNumber: number;
    reciterId: string;
  } | null>(null);
  const standbyMetaRef = useRef<{
    urls: string[];
    index: number;
    ayahNumber: number;
    reciterId: string;
  } | null>(null);
  const blobCacheRef = useRef<Map<string, string>>(new Map());
  const inflightPrefetchRef = useRef<Map<string, Promise<string | null>>>(new Map());
  const isManualStopRef = useRef(false);
  const isSwitchingSrcRef = useRef(false);
  const playRequestIdRef = useRef(0);
  const gaplessPlayerRef = useRef<GaplessQuranPlayer | null>(null);
  const gaplessTransitionRef = useRef<{
    nextAyah: Ayah | null;
    nextIteration: number;
    nextAyahIteration: number;
    isSameAyahRepeat: boolean;
  } | null>(null);
  const echoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const echoIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const ayahRefs = useRef<{ [key: number]: HTMLSpanElement | null }>({});

  const getActiveAudio = useCallback(() => audioPairRef.current![activeSlotRef.current], []);
  const getStandbyAudio = useCallback(
    () => audioPairRef.current![(1 - activeSlotRef.current) as 0 | 1],
    []
  );

  const [fontSize, setFontSize] = useState<number>(() => initialBundleRef.current.fontSize);

  const [tafsirFontSize, setTafsirFontSize] = useState<number>(
    () => initialBundleRef.current.tafsirFontSize
  );

  const [sidebarWidth, setSidebarWidth] = useState<number>(() => {
    const saved = localStorage.getItem(SIDEBAR_WIDTH_KEY);
    return saved ? parseInt(saved, 10) : 420;
  });

  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 768px)').matches : true
  );
  const [mobilePanelCollapsed, setMobilePanelCollapsed] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 768px)');
    const handleChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  const isResizing = useRef(false);
  const [darkMode, setDarkMode] = useState<boolean>(() => initialBundleRef.current.darkMode);

  const [settings, setSettings] = useState<AppSettings>(() => initialBundleRef.current.settings);
  const [showSettings, setShowSettings] = useState(false);
  const [juzListTab, setJuzListTab] = useState<'active' | 'surahs' | 'archive' | 'bookmarks'>('active');
  const [surahFilterQuery, setSurahFilterQuery] = useState('');
  const [bookmarkFeedback, setBookmarkFeedback] = useState<string | null>(null);

  const [progress, setProgress] = useState<UserProgress>(() => initialBundleRef.current.progress);

  const activeScopeKey = authUser ? `cloud_${authUser.uid}` : `local_${activeLocalProfileId}`;

  const computePrefsHash = useCallback(
    (bundle: ScopedUserBundle) =>
      JSON.stringify({
        lastReadJuz: bundle.progress.lastReadJuz ?? 0,
        settings: bundle.settings,
        darkMode: bundle.darkMode,
        fontSize: bundle.fontSize,
        tafsirFontSize: bundle.tafsirFontSize,
        reciterId: bundle.reciterId,
        tafsirId: bundle.tafsirId,
        playbackSpeed: bundle.playbackSpeed,
        searchHistory: bundle.searchHistory,
      }),
    []
  );

  const resetTransientViewForUserSwitch = useCallback(() => {
    isManualStopRef.current = true;
    if (audioPairRef.current) {
      for (const el of audioPairRef.current) {
        el.pause();
        el.removeAttribute('src');
        el.load();
      }
    }
    activeMetaRef.current = null;
    standbyMetaRef.current = null;
    lastSyncedAyahRef.current = null;
    setIsPlaying(false);
    setIsAudioLoading(false);
    setAudioError(null);
    setActiveAyah(null);
    setSelectedJuz(null);
    setJuzData(null);
    setViewMode(ViewMode.JuzList);
    setJuzListTab('active');
    setSearchQuery('');
    setSearchResults([]);
    setTotalSearchMatches(0);
    setShowResults(false);
    setHighlightTerm('');
    setAssistantMessages([]);
    setAssistantError(null);
    setRangeStart(null);
    setRangeEnd(null);
    setHideTextForTesting(false);
    setRevealedAyahs([]);
  }, []);

  const applyBundleToState = useCallback(
    (bundle: ScopedUserBundle) => {
      setProgress(bundle.progress);
      setSettings(bundle.settings);
      setDarkMode(bundle.darkMode);
      setFontSize(bundle.fontSize);
      setTafsirFontSize(bundle.tafsirFontSize);
      setSelectedReciter(RECITERS.find((r) => r.identifier === bundle.reciterId) || RECITERS[0]);
      setSelectedTafsir(
        TAFSIR_OPTIONS.find((t) => t.identifier === bundle.tafsirId) || TAFSIR_OPTIONS[0]
      );
      setPlaybackSpeed(bundle.playbackSpeed);
      setSearchHistory(bundle.searchHistory);
      lastCloudPrefsHashRef.current = computePrefsHash(bundle);
    },
    [computePrefsHash]
  );

  useEffect(() => {
    activeLocalProfileIdRef.current = activeLocalProfileId;
  }, [activeLocalProfileId]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const signupOpts = pendingSignupRef.current ?? undefined;
        pendingSignupRef.current = null;
        const nextScope = `cloud_${user.uid}`;
        if (loadedScopeRef.current !== nextScope) {
          resetTransientViewForUserSwitch();
          loadedScopeRef.current = '';
          const cachedCloudBundle = loadLocalScopedBundle(nextScope);
          applyBundleToState(cachedCloudBundle);
        }
        setAuthUser(user);
        setAuthError(null);
        setShowAuthPage(false);
        setShowLandingPage(false);
        try {
          const { bundle: cloudBundle, profileDisplayName } = await loadCloudUserBundle(
            user,
            signupOpts
          );
          setCloudDisplayName(profileDisplayName);
          applyBundleToState(cloudBundle);
          loadedScopeRef.current = nextScope;
        } catch (err) {
          console.error('Failed to sync cloud user bundle:', err);
          loadedScopeRef.current = nextScope;
        } finally {
          setAuthReady(true);
        }
      } else {
        clearCloudTracker();
        setAuthUser(null);
        setCloudDisplayName('');
        try {
          if (localStorage.getItem(REMEMBER_SESSION_KEY) === 'cloud') {
            localStorage.removeItem(REMEMBER_SESSION_KEY);
            setHasEnteredAppAsGuest(false);
            setShowLandingPage(true);
          }
        } catch {
          // Ignore storage access errors
        }
        const guestScope = `local_${activeLocalProfileIdRef.current}`;
        if (loadedScopeRef.current !== guestScope) {
          resetTransientViewForUserSwitch();
          const localBundle = loadLocalScopedBundle(guestScope);
          applyBundleToState(localBundle);
          loadedScopeRef.current = guestScope;
        }
        setAuthReady(true);
      }
    });
    return () => unsubscribe();
  }, [applyBundleToState, resetTransientViewForUserSwitch]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Persist complete bundle to active user's isolated localStorage scope and sync preferences to Firestore
  useEffect(() => {
    if (loadedScopeRef.current !== activeScopeKey) return;

    const currentBundle: ScopedUserBundle = {
      progress,
      settings,
      darkMode,
      fontSize,
      tafsirFontSize,
      reciterId: selectedReciter.identifier,
      tafsirId: selectedTafsir.identifier,
      playbackSpeed,
      searchHistory,
    };

    saveLocalScopedBundle(activeScopeKey, currentBundle);

    if (authReady && authUser) {
      const nextHash = computePrefsHash(currentBundle);
      if (nextHash !== lastCloudPrefsHashRef.current) {
        const uid = authUser.uid;
        const timer = setTimeout(() => {
          lastCloudPrefsHashRef.current = nextHash;
          saveCloudPreferences(uid, currentBundle).catch((err) => {
            console.error('Cloud preferences sync error:', err);
          });
        }, 1000);
        return () => clearTimeout(timer);
      }
    }
  }, [
    activeScopeKey,
    authReady,
    authUser,
    computePrefsHash,
    darkMode,
    fontSize,
    playbackSpeed,
    progress,
    searchHistory,
    selectedReciter.identifier,
    selectedTafsir.identifier,
    settings,
    tafsirFontSize,
  ]);

  useEffect(() => {
    if (!settings.enableArchive && juzListTab === 'archive') {
      setJuzListTab('active');
    }
    if (!settings.enableBookmarks && juzListTab === 'bookmarks') {
      setJuzListTab('active');
    }
  }, [settings.enableArchive, settings.enableBookmarks, juzListTab]);

  useEffect(() => {
    if (darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [darkMode]);

  useEffect(() => {
    if (audioPairRef.current) {
      audioPairRef.current[0].playbackRate = playbackSpeed;
      audioPairRef.current[1].playbackRate = playbackSpeed;
    }
    gaplessPlayerRef.current?.setPlaybackRate(playbackSpeed);
  }, [playbackSpeed]);

  const clearEchoTimer = useCallback(() => {
    if (echoTimerRef.current) {
      clearTimeout(echoTimerRef.current);
      echoTimerRef.current = null;
    }
    if (echoIntervalRef.current) {
      clearInterval(echoIntervalRef.current);
      echoIntervalRef.current = null;
    }
    setEchoRemaining(null);
  }, []);

  useEffect(() => {
    return () => {
      clearEchoTimer();
      blobCacheRef.current.forEach((url) => URL.revokeObjectURL(url));
      blobCacheRef.current.clear();
    };
  }, [clearEchoTimer]);

  const prefetchAyahBlob = useCallback((ayah: Ayah, reciter: Reciter): Promise<string | null> => {
    const key = `${reciter.identifier}:${ayah.number}`;
    const cached = blobCacheRef.current.get(key);
    if (cached) return Promise.resolve(cached);

    const inflight = inflightPrefetchRef.current.get(key);
    if (inflight) return inflight;

    const promise = (async () => {
      const urls = getAudioUrls(ayah, reciter);
      for (const url of urls) {
        try {
          const res = await fetch(url);
          if (!res.ok) continue;
          const blob = await res.blob();
          const objectUrl = URL.createObjectURL(blob);
          if (blobCacheRef.current.size >= 24) {
            const oldestKey = blobCacheRef.current.keys().next().value;
            if (oldestKey) {
              const oldUrl = blobCacheRef.current.get(oldestKey);
              if (oldUrl) URL.revokeObjectURL(oldUrl);
              blobCacheRef.current.delete(oldestKey);
            }
          }
          blobCacheRef.current.set(key, objectUrl);
          return objectUrl;
        } catch {
          // Try next CDN URL
        }
      }
      return null;
    })().finally(() => {
      inflightPrefetchRef.current.delete(key);
    });

    inflightPrefetchRef.current.set(key, promise);
    return promise;
  }, []);

  const safePause = useCallback(async () => {
    clearEchoTimer();
    gaplessPlayerRef.current?.pause();
    const audio = getActiveAudio();
    if (playPromiseRef.current) {
      try {
        await playPromiseRef.current;
      } catch {
        // Ignore aborted play requests
      } finally {
        playPromiseRef.current = null;
      }
    }
    audio.pause();
  }, [getActiveAudio, clearEchoTimer]);

  const isPlayingRef = useRef(isPlaying);
  const safePauseRef = useRef(safePause);
  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);
  useEffect(() => {
    safePauseRef.current = safePause;
  }, [safePause]);

  // Unlock Takbir & Web Audio engine on first user interaction for mobile browsers
  useEffect(() => {
    const handleFirstGesture = () => {
      unlockGaplessAudio();
      unlockTakbirAudio().then((ok) => {
        if (ok) {
          window.removeEventListener('pointerdown', handleFirstGesture);
          window.removeEventListener('touchstart', handleFirstGesture);
          window.removeEventListener('keydown', handleFirstGesture);
        }
      });
    };
    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    window.addEventListener('touchstart', handleFirstGesture, { passive: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('touchstart', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, []);

  const prayerOffsetsKey = JSON.stringify(prayerPrefs.prayerOffsets);
  const prayerAlertsKey = JSON.stringify(prayerPrefs.prayerAlerts);

  // Background prayer-time scheduler for Takbir & OS notification
  useEffect(() => {
    if (!prayerPrefs.takbirEnabled) return;

    let cancelled = false;
    let cachedDateKey = '';
    let todaysPrayers: PrayerTimeEntry[] = [];
    let exactTimeout: ReturnType<typeof setTimeout> | null = null;

    const clearExactTimer = () => {
      if (exactTimeout !== null) {
        clearTimeout(exactTimeout);
        exactTimeout = null;
      }
    };

    const scheduleExactNext = (adjustedPrayers: PrayerTimeEntry[], now: Date) => {
      clearExactTimer();
      const nowMsOfDay =
        ((now.getHours() * 60 + now.getMinutes()) * 60 + now.getSeconds()) * 1000 +
        now.getMilliseconds();
      const currentPrefs = prayerPrefsRef.current;

      const upcoming = adjustedPrayers
        .filter((p) => currentPrefs.prayerAlerts[p.id])
        .map((p) => p.minutesFromMidnight * 60 * 1000 - nowMsOfDay)
        .filter((delta) => delta > 0)
        .sort((a, b) => a - b)[0];

      if (typeof upcoming === 'number' && upcoming < 24 * 60 * 60 * 1000) {
        exactTimeout = setTimeout(() => {
          checkPrayerTimes();
        }, upcoming + 250);
      }
    };

    const checkPrayerTimes = async () => {
      if (cancelled) return;
      const currentPrefs = prayerPrefsRef.current;
      if (!currentPrefs.takbirEnabled) return;

      const now = new Date();
      const dateKey = getPrayerDateKey(now);

      if (dateKey !== cachedDateKey || todaysPrayers.length === 0) {
        try {
          const result = await fetchPrayerTimes({
            latitude: currentPrefs.location.latitude,
            longitude: currentPrefs.location.longitude,
            waqf: currentPrefs.waqf,
            date: now,
          });
          if (cancelled) return;
          cachedDateKey = dateKey;
          todaysPrayers = result.prayers;
        } catch {
          return;
        }
      }

      const adjustedPrayers = applyPrayerOffsets(todaysPrayers, currentPrefs.prayerOffsets);
      scheduleExactNext(adjustedPrayers, now);

      const nowMinutes = now.getHours() * 60 + now.getMinutes();
      // 5-minute catch-up window so throttled/backgrounded mobile timers never miss an Adhan
      const matched = adjustedPrayers.find(
        (p) =>
          currentPrefs.prayerAlerts[p.id] &&
          nowMinutes >= p.minutesFromMidnight &&
          nowMinutes <= p.minutesFromMidnight + 5
      );
      if (!matched) return;

      const notifyKey = `${dateKey}:${matched.id}:${matched.minutesFromMidnight}:${currentPrefs.waqf}:${currentPrefs.location.latitude.toFixed(
        2
      )},${currentPrefs.location.longitude.toFixed(2)}`;
      if (hasNotifiedPrayer(notifyKey)) return;

      markPrayerNotified(notifyKey);
      setActivePrayerAlert(matched);

      if (isPlayingRef.current) {
        await safePauseRef.current();
        setIsPlaying(false);
      }

      const playRes = await playTakbir(currentPrefs.takbirVolume);
      setTakbirAutoplayBlocked(playRes.blocked);

      const notifPerm =
        typeof Notification !== 'undefined' ? Notification.permission : 'unsupported';
      if (currentPrefs.desktopNotificationEnabled || notifPerm === 'granted') {
        showBrowserPrayerNotification({
          prayerLabel: matched.label,
          time12: matched.time12,
          locationName: currentPrefs.location.name,
          waqfLabel: currentPrefs.waqf === 'shia' ? 'الوقف الشيعي' : 'الوقف السني',
          // If Takbir audio played cleanly, vibrate/show quietly; if blocked by mobile browser, let OS sound alert the user
          silent: playRes.played,
        });
      }
    };

    const handleWake = () => {
      if (document.visibilityState === 'visible') {
        checkPrayerTimes();
      }
    };

    checkPrayerTimes();
    const interval = setInterval(checkPrayerTimes, 10000);
    document.addEventListener('visibilitychange', handleWake);
    window.addEventListener('focus', checkPrayerTimes);
    window.addEventListener('pageshow', checkPrayerTimes);
    window.addEventListener('online', checkPrayerTimes);

    return () => {
      cancelled = true;
      clearExactTimer();
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleWake);
      window.removeEventListener('focus', checkPrayerTimes);
      window.removeEventListener('pageshow', checkPrayerTimes);
      window.removeEventListener('online', checkPrayerTimes);
    };
  }, [
    prayerPrefs.takbirEnabled,
    prayerPrefs.waqf,
    prayerPrefs.location.latitude,
    prayerPrefs.location.longitude,
    prayerOffsetsKey,
    prayerAlertsKey,
  ]);

  const stopPlayback = useCallback(async () => {
    isManualStopRef.current = true;
    playRequestIdRef.current += 1;
    gaplessTransitionRef.current = null;
    gaplessPlayerRef.current?.stop();
    clearEchoTimer();
    await safePause();
    if (audioPairRef.current) {
      for (const el of audioPairRef.current) {
        el.pause();
        el.removeAttribute('src');
        el.load();
      }
    }
    activeMetaRef.current = null;
    standbyMetaRef.current = null;
    setIsPlaying(false);
    setIsAudioLoading(false);
    setAudioError(null);
    setCurrentIteration(1);
    setCurrentAyahIteration(1);
  }, [safePause, clearEchoTimer]);

  const recordAyahProgress = useCallback(
    (ayah: Ayah) => {
      if (!settings.enableBookmarks || !settings.autoSaveLastPosition) return;
      if (!ayah.juz) return;
      const ayahsList = juzData?.number === ayah.juz ? juzData.ayahs : null;
      const idx = ayahsList ? ayahsList.findIndex((a) => a.number === ayah.number) : -1;

      setProgress((prev) => {
        const existing = prev.juzProgress[ayah.juz];
        const nextIdx = idx >= 0 ? idx : existing?.lastIndex ?? 0;
        const nextTotal = ayahsList ? ayahsList.length : existing?.total ?? 0;

        if (authUser && lastSyncedAyahRef.current !== ayah.number) {
          lastSyncedAyahRef.current = ayah.number;
          const isCompleted = prev.completedJuzs.includes(ayah.juz);
          const archivedEntry = prev.archivedJuzs.find((a) => a.juz === ayah.juz);
          upsertCloudJuzState(
            authUser.uid,
            ayah.juz,
            {
              completed: isCompleted,
              completedAt: isCompleted ? Date.now() : 0,
              archived: Boolean(archivedEntry),
              archivedAt: archivedEntry?.archivedAt || 0,
              lastIndex: nextIdx,
              total: nextTotal,
              lastAyahNumber: ayah.number,
              lastSurahName: ayah.surah.name,
              lastNumberInSurah: ayah.numberInSurah,
            },
            'progress'
          ).catch((err) => console.error('Cloud ayah progress sync error:', err));
        }

        return {
          ...prev,
          lastReadJuz: ayah.juz,
          juzProgress: {
            ...prev.juzProgress,
            [ayah.juz]: {
              lastIndex: nextIdx,
              total: nextTotal,
              lastAyahNumber: ayah.number,
              lastSurahName: ayah.surah.name,
              lastNumberInSurah: ayah.numberInSurah,
              updatedAt: Date.now(),
            },
          },
        };
      });
    },
    [juzData, settings.enableBookmarks, settings.autoSaveLastPosition, authUser]
  );

  const toggleBookmarkForAyah = useCallback(
    (ayah: Ayah) => {
      const id = `${ayah.juz}:${ayah.number}`;
      setProgress((prev) => {
        const exists = prev.bookmarks.some((b) => b.id === id);
        if (exists) {
          setBookmarkFeedback('تمت إزالة علامة الوصول');
          setTimeout(() => setBookmarkFeedback(null), 2000);
          if (authUser) {
            deleteCloudBookmark(authUser.uid, ayah.juz, ayah.number).catch((err) =>
              console.error('Cloud bookmark delete error:', err)
            );
          }
          return {
            ...prev,
            bookmarks: prev.bookmarks.filter((b) => b.id !== id),
          };
        }
        const entry: BookmarkEntry = {
          id,
          juz: ayah.juz,
          ayahNumber: ayah.number,
          numberInSurah: ayah.numberInSurah,
          surahName: ayah.surah.name,
          ayahSnippet: ayah.text.slice(0, 90) + (ayah.text.length > 90 ? '...' : ''),
          savedAt: Date.now(),
        };
        setBookmarkFeedback('تم خزن موضع الوصول ✓');
        setTimeout(() => setBookmarkFeedback(null), 2200);
        if (authUser) {
          saveCloudBookmark(authUser.uid, entry).catch((err) =>
            console.error('Cloud bookmark save error:', err)
          );
        }
        return {
          ...prev,
          bookmarks: [entry, ...prev.bookmarks],
        };
      });
    },
    [authUser]
  );

  const removeBookmarkById = useCallback(
    (id: string) => {
      setProgress((prev) => {
        const target = prev.bookmarks.find((b) => b.id === id);
        if (authUser && target) {
          deleteCloudBookmark(authUser.uid, target.juz, target.ayahNumber).catch((err) =>
            console.error('Cloud bookmark delete error:', err)
          );
        }
        return {
          ...prev,
          bookmarks: prev.bookmarks.filter((b) => b.id !== id),
        };
      });
    },
    [authUser]
  );

  const toggleArchiveJuz = useCallback(
    (juzNum: number) => {
      setProgress((prev) => {
        const exists = prev.archivedJuzs.some((a) => a.juz === juzNum);
        const isCompleted = prev.completedJuzs.includes(juzNum);
        const prog = prev.juzProgress[juzNum];
        const nextArchived = !exists;
        const now = Date.now();

        if (authUser) {
          upsertCloudJuzState(
            authUser.uid,
            juzNum,
            {
              completed: isCompleted,
              completedAt: isCompleted ? now : 0,
              archived: nextArchived,
              archivedAt: nextArchived ? now : 0,
              lastIndex: prog?.lastIndex ?? 0,
              total: prog?.total ?? 0,
              lastAyahNumber: prog?.lastAyahNumber ?? 0,
              lastSurahName: prog?.lastSurahName ?? '',
              lastNumberInSurah: prog?.lastNumberInSurah ?? 0,
            },
            'status'
          ).catch((err) => console.error('Cloud archive toggle error:', err));
        }

        if (exists) {
          return {
            ...prev,
            archivedJuzs: prev.archivedJuzs.filter((a) => a.juz !== juzNum),
          };
        }
        return {
          ...prev,
          archivedJuzs: [
            {
              juz: juzNum,
              archivedAt: now,
              completedAt: isCompleted ? now : undefined,
            },
            ...prev.archivedJuzs,
          ],
        };
      });
    },
    [authUser]
  );

  const scrollToAyah = useCallback(
    (ayahNumber: number, force = false) => {
      if (!force && !settings.autoScrollToAyah) return;
      if (typeof document !== 'undefined' && document.hidden) return;
      setTimeout(() => {
        ayahRefs.current[ayahNumber]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
    },
    [settings.autoScrollToAyah]
  );

  const updateMediaSessionMetadata = useCallback((ayah: Ayah, reciter: Reciter) => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    if (typeof MediaMetadata === 'undefined') return;
    try {
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      navigator.mediaSession.metadata = new MediaMetadata({
        title: `${ayah.surah.name} · آية ${ayah.numberInSurah}`,
        artist: reciter.name,
        album: `مصحف الأجزاء · الجزء ${ayah.juz}`,
        artwork: [
          { src: `${origin}/icon-192.png`, sizes: '192x192', type: 'image/png' },
          { src: `${origin}/icon-512.png`, sizes: '512x512', type: 'image/png' },
        ],
      });
    } catch {
      // Ignore MediaMetadata errors on unsupported browsers
    }
  }, []);

  const computeNextTransition = useCallback(
    (
      fromAyah: Ayah,
      passageIteration: number,
      ayahIteration: number
    ): {
      nextAyah: Ayah | null;
      nextIteration: number;
      nextAyahIteration: number;
      isSameAyahRepeat: boolean;
    } => {
      if (!juzData) {
        return {
          nextAyah: null,
          nextIteration: 1,
          nextAyahIteration: 1,
          isSameAyahRepeat: false,
        };
      }
      const currentIndex = juzData.ayahs.findIndex((a) => a.number === fromAyah.number);
      if (currentIndex === -1) {
        return {
          nextAyah: null,
          nextIteration: 1,
          nextAyahIteration: 1,
          isSameAyahRepeat: false,
        };
      }

      if (activePattern === 'listening') {
        if (repeatMode === 'single') {
          return {
            nextAyah: fromAyah,
            nextIteration: 1,
            nextAyahIteration: 1,
            isSameAyahRepeat: true,
          };
        }
        if (currentIndex < juzData.ayahs.length - 1) {
          return {
            nextAyah: juzData.ayahs[currentIndex + 1],
            nextIteration: 1,
            nextAyahIteration: 1,
            isSameAyahRepeat: false,
          };
        }
        if (repeatMode === 'juz') {
          return {
            nextAyah: juzData.ayahs[0],
            nextIteration: 1,
            nextAyahIteration: 1,
            isSameAyahRepeat: false,
          };
        }
        return {
          nextAyah: null,
          nextIteration: 1,
          nextAyahIteration: 1,
          isSameAyahRepeat: false,
        };
      }

      // Memorization mode:
      // 1) Repeat current ayah up to ayahRepeatCount
      if (ayahIteration < ayahRepeatCount) {
        return {
          nextAyah: fromAyah,
          nextIteration: passageIteration,
          nextAyahIteration: ayahIteration + 1,
          isSameAyahRepeat: true,
        };
      }

      // 2) Move to next ayah in selected range (or repeat range up to rangeRepeatCount; 0 = infinite)
      if (rangeStart !== null && rangeEnd !== null) {
        const idxA = juzData.ayahs.findIndex((a) => a.number === rangeStart);
        const idxB = juzData.ayahs.findIndex((a) => a.number === rangeEnd);
        if (idxA !== -1 && idxB !== -1) {
          const startIndex = Math.min(idxA, idxB);
          const endIndex = Math.max(idxA, idxB);
          if (currentIndex >= startIndex && currentIndex < endIndex) {
            return {
              nextAyah: juzData.ayahs[currentIndex + 1],
              nextIteration: passageIteration,
              nextAyahIteration: 1,
              isSameAyahRepeat: false,
            };
          }
          if (rangeRepeatCount === 0 || passageIteration < rangeRepeatCount) {
            const startAyah = juzData.ayahs[startIndex];
            return {
              nextAyah: startAyah,
              nextIteration: passageIteration + 1,
              nextAyahIteration: 1,
              isSameAyahRepeat: startAyah.number === fromAyah.number,
            };
          }
          return {
            nextAyah: null,
            nextIteration: 1,
            nextAyahIteration: 1,
            isSameAyahRepeat: false,
          };
        }
      }

      // Fallback when no range is set: repeat single ayah according to rangeRepeatCount (0 = infinite)
      if (rangeRepeatCount === 0 || passageIteration < rangeRepeatCount) {
        return {
          nextAyah: fromAyah,
          nextIteration: passageIteration + 1,
          nextAyahIteration: 1,
          isSameAyahRepeat: true,
        };
      }
      return {
        nextAyah: null,
        nextIteration: 1,
        nextAyahIteration: 1,
        isSameAyahRepeat: false,
      };
    },
    [juzData, activePattern, repeatMode, rangeStart, rangeEnd, rangeRepeatCount, ayahRepeatCount]
  );

  const preloadUpcomingAyahs = useCallback(
    (fromAyah: Ayah, reciter: Reciter, passageIteration: number, ayahIteration: number) => {
      if (!juzData) return;
      const transition = computeNextTransition(fromAyah, passageIteration, ayahIteration);
      const nextAyah = transition.nextAyah;
      const useGapless = supportsGaplessWebAudio();
      const shouldQueueGapless =
        useGapless && !(activePattern === 'memorization' && pauseBetweenSeconds > 0);
      const staySingleElement =
        !isDesktop || (typeof document !== 'undefined' && document.hidden);

      gaplessTransitionRef.current = transition;

      if (useGapless && gaplessPlayerRef.current?.isPlaying()) {
        if (nextAyah && shouldQueueGapless) {
          const nextKey = `${reciter.identifier}:${nextAyah.number}`;
          const cachedTrimmed = getCachedTrimmedAyah(nextKey);
          if (cachedTrimmed) {
            gaplessPlayerRef.current.queueNext(nextAyah.number, cachedTrimmed);
          } else {
            const expectedCurrentAyah = fromAyah.number;
            prepareTrimmedAyah(nextKey, getAudioUrls(nextAyah, reciter)).then((trimmed) => {
              if (!trimmed) return;
              const player = gaplessPlayerRef.current;
              const latestTrans = gaplessTransitionRef.current;
              if (
                player?.isPlaying() &&
                player.getCurrentAyahNumber() === expectedCurrentAyah &&
                latestTrans?.nextAyah?.number === nextAyah.number
              ) {
                player.queueNext(nextAyah.number, trimmed);
              }
            });
          }
        } else {
          gaplessPlayerRef.current.clearQueued();
        }

        // Pre-decode upcoming ayahs into trimmed PCM buffers for zero-gap continuous playback
        const idx = juzData.ayahs.findIndex((a) => a.number === fromAyah.number);
        if (idx !== -1) {
          const lookahead = staySingleElement ? 5 : 4;
          for (let offset = 1; offset <= lookahead; offset++) {
            const upcoming = juzData.ayahs[idx + offset];
            if (upcoming) {
              prepareTrimmedAyah(
                `${reciter.identifier}:${upcoming.number}`,
                getAudioUrls(upcoming, reciter)
              );
            }
          }
        }
        return;
      }

      if (nextAyah && !transition.isSameAyahRepeat) {
        if (!staySingleElement) {
          const standby = getStandbyAudio();
          const existingStandby = standbyMetaRef.current;
          if (
            !existingStandby ||
            existingStandby.ayahNumber !== nextAyah.number ||
            existingStandby.reciterId !== reciter.identifier
          ) {
            const urls = getAudioUrls(nextAyah, reciter);
            const cachedBlob = blobCacheRef.current.get(`${reciter.identifier}:${nextAyah.number}`);
            standbyMetaRef.current = {
              urls,
              index: 0,
              ayahNumber: nextAyah.number,
              reciterId: reciter.identifier,
            };
            standby.pause();
            standby.src = cachedBlob || urls[0];
            standby.playbackRate = playbackSpeed;
            standby.load();
          }
        }
        prefetchAyahBlob(nextAyah, reciter);
      }

      const idx = juzData.ayahs.findIndex((a) => a.number === fromAyah.number);
      if (idx !== -1) {
        const lookahead = staySingleElement ? 5 : 3;
        for (let offset = 1; offset <= lookahead; offset++) {
          const upcoming = juzData.ayahs[idx + offset];
          if (upcoming) {
            prefetchAyahBlob(upcoming, reciter);
          }
        }
      }
    },
    [
      juzData,
      isDesktop,
      activePattern,
      pauseBetweenSeconds,
      computeNextTransition,
      getStandbyAudio,
      playbackSpeed,
      prefetchAyahBlob,
    ]
  );

  const playAyah = useCallback(
    async (ayah: Ayah, reciterOverride?: Reciter) => {
      const reciterToUse = reciterOverride || selectedReciter;
      const reqId = ++playRequestIdRef.current;
      clearEchoTimer();
      setActiveAyah(ayah);
      setAudioError(null);
      isManualStopRef.current = false;
      recordAyahProgress(ayah);

      const audio = getActiveAudio();
      const standby = getStandbyAudio();
      const urls = getAudioUrls(ayah, reciterToUse);
      const ayahKey = `${reciterToUse.identifier}:${ayah.number}`;

      standby.pause();
      await safePause();
      if (reqId !== playRequestIdRef.current) return;

      updateMediaSessionMetadata(ayah, reciterToUse);

      // Prefer Web Audio API gapless & silence-trimmed playback when supported
      if (supportsGaplessWebAudio() && gaplessPlayerRef.current) {
        const cachedTrimmed = getCachedTrimmedAyah(ayahKey);
        if (!cachedTrimmed) {
          setIsAudioLoading(true);
        }
        const trimmed = cachedTrimmed || (await prepareTrimmedAyah(ayahKey, urls));
        if (reqId !== playRequestIdRef.current) return;

        if (trimmed) {
          audio.pause();
          activeMetaRef.current = {
            urls,
            index: 0,
            ayahNumber: ayah.number,
            reciterId: reciterToUse.identifier,
          };
          standbyMetaRef.current = null;
          const started = await gaplessPlayerRef.current.playNow(
            ayah.number,
            trimmed,
            playbackSpeed,
            0
          );
          if (reqId !== playRequestIdRef.current) return;
          if (started) {
            setIsPlaying(true);
            setIsAudioLoading(false);
            preloadUpcomingAyahs(ayah, reciterToUse, currentIteration, currentAyahIteration);
            return;
          }
        }
      }

      // Automatic HTMLAudioElement fallback if Web Audio / CORS decode is unavailable
      gaplessPlayerRef.current?.stop();
      const cachedBlob = blobCacheRef.current.get(ayahKey);
      if (!cachedBlob) {
        setIsAudioLoading(true);
      }

      activeMetaRef.current = {
        urls,
        index: 0,
        ayahNumber: ayah.number,
        reciterId: reciterToUse.identifier,
      };
      standbyMetaRef.current = null;

      isSwitchingSrcRef.current = true;
      audio.src = cachedBlob || urls[0];
      audio.playbackRate = playbackSpeed;

      preloadUpcomingAyahs(ayah, reciterToUse, currentIteration, currentAyahIteration);

      try {
        const promise = audio.play();
        if (promise !== undefined) {
          playPromiseRef.current = promise;
          await promise;
        }
        isSwitchingSrcRef.current = false;
        setIsPlaying(true);
        setIsAudioLoading(false);
      } catch (err: any) {
        isSwitchingSrcRef.current = false;
        if (err?.name === 'AbortError') {
          return;
        }
        if (activeMetaRef.current && activeMetaRef.current.index + 1 < activeMetaRef.current.urls.length) {
          activeMetaRef.current.index += 1;
          audio.src = activeMetaRef.current.urls[activeMetaRef.current.index];
          audio.playbackRate = playbackSpeed;
          try {
            const fallbackPromise = audio.play();
            if (fallbackPromise !== undefined) {
              playPromiseRef.current = fallbackPromise;
              await fallbackPromise;
            }
            setIsPlaying(true);
            setIsAudioLoading(false);
            return;
          } catch (fallbackErr: any) {
            if (fallbackErr?.name === 'AbortError') return;
          }
        }
        setIsAudioLoading(false);
        setIsPlaying(false);
        setAudioError(`تعذر تشغيل التلاوة بصوت القارئ ${reciterToUse.name}. اضغط إعادة المحاولة.`);
      }
    },
    [
      selectedReciter,
      clearEchoTimer,
      playbackSpeed,
      safePause,
      recordAyahProgress,
      getActiveAudio,
      getStandbyAudio,
      preloadUpcomingAyahs,
      updateMediaSessionMetadata,
      currentIteration,
      currentAyahIteration,
    ]
  );

  const executeTransition = useCallback(
    (
      transition: {
        nextAyah: Ayah | null;
        nextIteration: number;
        nextAyahIteration: number;
        isSameAyahRepeat: boolean;
      }
    ) => {
      if (!transition.nextAyah) {
        gaplessTransitionRef.current = null;
        gaplessPlayerRef.current?.stop();
        setIsPlaying(false);
        setCurrentIteration(1);
        setCurrentAyahIteration(1);
        return;
      }

      setCurrentIteration(transition.nextIteration);
      setCurrentAyahIteration(transition.nextAyahIteration);

      // If Web Audio gapless player is active, play the trimmed ayah seamlessly
      if (supportsGaplessWebAudio() && gaplessPlayerRef.current && transition.nextAyah) {
        const nextAyah = transition.nextAyah;
        const nextKey = `${selectedReciter.identifier}:${nextAyah.number}`;
        const cachedTrimmed = getCachedTrimmedAyah(nextKey);
        if (cachedTrimmed) {
          updateMediaSessionMetadata(nextAyah, selectedReciter);
          gaplessPlayerRef.current
            .playNow(nextAyah.number, cachedTrimmed, playbackSpeed, 0)
            .then((started) => {
              if (started) {
                setActiveAyah(nextAyah);
                setAudioError(null);
                setIsAudioLoading(false);
                setIsPlaying(true);
                recordAyahProgress(nextAyah);
                scrollToAyah(nextAyah.number);
                preloadUpcomingAyahs(
                  nextAyah,
                  selectedReciter,
                  transition.nextIteration,
                  transition.nextAyahIteration
                );
              } else {
                playAyah(nextAyah);
              }
            });
          return;
        }
      }

      if (transition.isSameAyahRepeat) {
        const activeAudio = getActiveAudio();
        activeAudio.currentTime = 0;
        activeAudio.playbackRate = playbackSpeed;
        const p = activeAudio.play();
        if (p !== undefined) {
          playPromiseRef.current = p;
          p.catch(() => {});
        }
        setIsPlaying(true);
        if (activeAyah) {
          preloadUpcomingAyahs(
            activeAyah,
            selectedReciter,
            transition.nextIteration,
            transition.nextAyahIteration
          );
        }
        return;
      }

      const nextAyah = transition.nextAyah;
      const staySingleElement =
        !isDesktop || (typeof document !== 'undefined' && document.hidden);

      // Update lock-screen MediaSession synchronously before switching source
      updateMediaSessionMetadata(nextAyah, selectedReciter);

      // CRITICAL FOR BACKGROUND/LOCK-SCREEN PLAYBACK:
      // Mobile browsers (Samsung Browser, Chrome Android, Safari) keep background audio
      // alive ONLY on the currently active HTMLAudioElement. Reusing the active element
      // synchronously inside `ended` with prefetched blob URLs keeps recitation uninterrupted.
      if (staySingleElement) {
        const activeAudio = getActiveAudio();
        const urls = getAudioUrls(nextAyah, selectedReciter);
        const cachedBlob = blobCacheRef.current.get(
          `${selectedReciter.identifier}:${nextAyah.number}`
        );

        activeMetaRef.current = {
          urls,
          index: 0,
          ayahNumber: nextAyah.number,
          reciterId: selectedReciter.identifier,
        };
        standbyMetaRef.current = null;

        isSwitchingSrcRef.current = true;
        activeAudio.src = cachedBlob || urls[0];
        activeAudio.playbackRate = playbackSpeed;
        const promise = activeAudio.play();
        if (promise !== undefined) {
          playPromiseRef.current = promise;
          promise
            .then(() => {
              isSwitchingSrcRef.current = false;
            })
            .catch((err: any) => {
              isSwitchingSrcRef.current = false;
              if (err?.name === 'AbortError') return;
              // Retry fallback CDN URL on the SAME active audio element
              const meta = activeMetaRef.current;
              if (meta && meta.index + 1 < meta.urls.length) {
                meta.index += 1;
                activeAudio.src = meta.urls[meta.index];
                activeAudio.playbackRate = playbackSpeed;
                const retry = activeAudio.play();
                if (retry !== undefined) {
                  playPromiseRef.current = retry;
                  retry.catch(() => {
                    setIsPlaying(false);
                    setIsAudioLoading(false);
                  });
                }
              } else {
                setIsPlaying(false);
                setIsAudioLoading(false);
              }
            });
        } else {
          isSwitchingSrcRef.current = false;
        }

        setActiveAyah(nextAyah);
        setAudioError(null);
        setIsAudioLoading(!cachedBlob);
        setIsPlaying(true);
        recordAyahProgress(nextAyah);
        scrollToAyah(nextAyah.number);
        preloadUpcomingAyahs(
          nextAyah,
          selectedReciter,
          transition.nextIteration,
          transition.nextAyahIteration
        );
        return;
      }

      const standby = getStandbyAudio();
      const standbyMeta = standbyMetaRef.current;

      if (
        standbyMeta &&
        standbyMeta.ayahNumber === nextAyah.number &&
        standbyMeta.reciterId === selectedReciter.identifier &&
        !standby.error &&
        standby.getAttribute('src')
      ) {
        activeSlotRef.current = (1 - activeSlotRef.current) as 0 | 1;
        activeMetaRef.current = standbyMeta;
        standbyMetaRef.current = null;

        standby.currentTime = 0;
        standby.playbackRate = playbackSpeed;
        const promise = standby.play();
        if (promise !== undefined) {
          playPromiseRef.current = promise;
          promise.catch((err: any) => {
            if (err?.name !== 'AbortError') {
              playAyah(nextAyah);
            }
          });
        }

        setActiveAyah(nextAyah);
        setAudioError(null);
        setIsAudioLoading(false);
        setIsPlaying(true);
        recordAyahProgress(nextAyah);
        scrollToAyah(nextAyah.number);
        preloadUpcomingAyahs(
          nextAyah,
          selectedReciter,
          transition.nextIteration,
          transition.nextAyahIteration
        );
      } else {
        scrollToAyah(nextAyah.number);
        playAyah(nextAyah);
      }
    },
    [
      activeAyah,
      isDesktop,
      getActiveAudio,
      getStandbyAudio,
      playbackSpeed,
      playAyah,
      preloadUpcomingAyahs,
      recordAyahProgress,
      scrollToAyah,
      selectedReciter,
      updateMediaSessionMetadata,
    ]
  );

  const pendingTransitionRef = useRef<{
    nextAyah: Ayah | null;
    nextIteration: number;
    nextAyahIteration: number;
    isSameAyahRepeat: boolean;
  } | null>(null);

  const skipEchoPause = useCallback(() => {
    clearEchoTimer();
    const pending = pendingTransitionRef.current;
    pendingTransitionRef.current = null;
    if (pending) {
      executeTransition(pending);
    }
  }, [clearEchoTimer, executeTransition]);

  const playNextAyah = useCallback(() => {
    if (!juzData || !activeAyah) return;
    const transition = computeNextTransition(activeAyah, currentIteration, currentAyahIteration);

    if (!transition.nextAyah) {
      setIsPlaying(false);
      setCurrentIteration(1);
      setCurrentAyahIteration(1);
      return;
    }

    if (activePattern === 'memorization' && pauseBetweenSeconds > 0) {
      clearEchoTimer();
      pendingTransitionRef.current = transition;
      setEchoRemaining(pauseBetweenSeconds);

      echoIntervalRef.current = setInterval(() => {
        setEchoRemaining((prev) => (prev !== null && prev > 1 ? prev - 1 : prev));
      }, 1000);

      echoTimerRef.current = setTimeout(() => {
        clearEchoTimer();
        const pending = pendingTransitionRef.current;
        pendingTransitionRef.current = null;
        if (pending) {
          executeTransition(pending);
        }
      }, pauseBetweenSeconds * 1000);
      return;
    }

    executeTransition(transition);
  }, [
    juzData,
    activeAyah,
    computeNextTransition,
    currentIteration,
    currentAyahIteration,
    activePattern,
    pauseBetweenSeconds,
    clearEchoTimer,
    executeTransition,
  ]);

  const playPrevAyah = useCallback(() => {
    if (!juzData || !activeAyah) return;
    const currentIndex = juzData.ayahs.findIndex((a) => a.number === activeAyah.number);
    if (currentIndex > 0) {
      const prev = juzData.ayahs[currentIndex - 1];
      setCurrentIteration(1);
      setCurrentAyahIteration(1);
      scrollToAyah(prev.number);
      playAyah(prev);
    }
  }, [juzData, activeAyah, playAyah, scrollToAyah]);

  // Keep standby preloaded whenever playback settings/range change during playback
  useEffect(() => {
    if (isPlaying && activeAyah) {
      preloadUpcomingAyahs(activeAyah, selectedReciter, currentIteration, currentAyahIteration);
    }
  }, [
    isPlaying,
    activeAyah,
    selectedReciter,
    activePattern,
    repeatMode,
    rangeStart,
    rangeEnd,
    rangeRepeatCount,
    ayahRepeatCount,
    currentIteration,
    currentAyahIteration,
    preloadUpcomingAyahs,
  ]);

  // Keep latest callbacks in refs so audio event listeners are attached once without leaks
  const playNextAyahRef = useRef(playNextAyah);
  const playbackSpeedRef = useRef(playbackSpeed);
  const selectedReciterRef = useRef(selectedReciter);

  useEffect(() => {
    playNextAyahRef.current = playNextAyah;
  }, [playNextAyah]);

  useEffect(() => {
    playbackSpeedRef.current = playbackSpeed;
  }, [playbackSpeed]);

  useEffect(() => {
    selectedReciterRef.current = selectedReciter;
  }, [selectedReciter]);

  useEffect(() => {
    const pair = audioPairRef.current;
    if (!pair) return;

    const cleanups = pair.map((audio, slotIndex) => {
      const isCurrentActive = () => activeSlotRef.current === slotIndex;

      const handleLoadedMetadata = () => {
        audio.playbackRate = playbackSpeedRef.current;
      };

      const handleCanPlay = () => {
        audio.playbackRate = playbackSpeedRef.current;
        if (isCurrentActive()) {
          setIsAudioLoading(false);
        }
      };

      const handlePlay = () => {
        if (isCurrentActive()) {
          setIsPlaying(true);
          setIsAudioLoading(false);
        }
      };

      const handlePause = () => {
        if (isCurrentActive() && !audio.ended && !isSwitchingSrcRef.current) {
          setIsPlaying(false);
        }
      };

      const handleTimeUpdate = () => {
        if (!isCurrentActive()) return;
        if (
          typeof navigator !== 'undefined' &&
          'mediaSession' in navigator &&
          typeof navigator.mediaSession.setPositionState === 'function' &&
          Number.isFinite(audio.duration) &&
          audio.duration > 0
        ) {
          try {
            navigator.mediaSession.setPositionState({
              duration: audio.duration,
              playbackRate: audio.playbackRate || 1,
              position: Math.min(audio.currentTime, audio.duration),
            });
          } catch {
            // Ignore position state errors on partial streams
          }
        }
      };

      const handleEnded = () => {
        if (isCurrentActive()) {
          playNextAyahRef.current();
        }
      };

      const handleError = () => {
        if (isManualStopRef.current || !audio.getAttribute('src')) {
          return;
        }
        const meta = isCurrentActive() ? activeMetaRef.current : standbyMetaRef.current;
        if (meta && meta.index + 1 < meta.urls.length) {
          meta.index += 1;
          audio.src = meta.urls[meta.index];
          audio.playbackRate = playbackSpeedRef.current;
          if (isCurrentActive()) {
            const p = audio.play();
            if (p !== undefined) {
              playPromiseRef.current = p;
              p.catch(() => {});
            }
          } else {
            audio.load();
          }
          return;
        }
        if (isCurrentActive()) {
          isSwitchingSrcRef.current = false;
          setIsAudioLoading(false);
          setIsPlaying(false);
          setAudioError(`تعذر تحميل ملف الصوت للقارئ ${selectedReciterRef.current.name}.`);
        }
      };

      audio.addEventListener('loadedmetadata', handleLoadedMetadata);
      audio.addEventListener('canplay', handleCanPlay);
      audio.addEventListener('play', handlePlay);
      audio.addEventListener('pause', handlePause);
      audio.addEventListener('timeupdate', handleTimeUpdate);
      audio.addEventListener('ended', handleEnded);
      audio.addEventListener('error', handleError);

      return () => {
        audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
        audio.removeEventListener('canplay', handleCanPlay);
        audio.removeEventListener('play', handlePlay);
        audio.removeEventListener('pause', handlePause);
        audio.removeEventListener('timeupdate', handleTimeUpdate);
        audio.removeEventListener('ended', handleEnded);
        audio.removeEventListener('error', handleError);
      };
    });

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, []);

  const handleReciterChange = (reciterId: string) => {
    const newReciter = RECITERS.find((rec) => rec.identifier === reciterId);
    if (!newReciter) return;
    setSelectedReciter(newReciter);
    setAudioError(null);
    standbyMetaRef.current = null;
    gaplessTransitionRef.current = null;

    if (activeAyah) {
      if (isPlaying) {
        playAyah(activeAyah, newReciter);
      } else {
        isManualStopRef.current = true;
        gaplessPlayerRef.current?.stop();
        if (audioPairRef.current) {
          for (const el of audioPairRef.current) {
            el.pause();
            el.removeAttribute('src');
            el.load();
          }
        }
        activeMetaRef.current = null;
      }
    }
  };

  const handlePlayPauseToggle = useCallback(async () => {
    const targetAyah = activeAyah || juzData?.ayahs[0] || null;
    if (!targetAyah) return;

    const audio = getActiveAudio();

    if (echoRemaining !== null) {
      clearEchoTimer();
      pendingTransitionRef.current = null;
      setIsPlaying(false);
      return;
    }

    if (isPlaying) {
      await safePause();
      setIsPlaying(false);
      return;
    }

    // Fast resume if paused inside the gapless Web Audio engine
    const targetKey = `${selectedReciter.identifier}:${targetAyah.number}`;
    if (
      gaplessPlayerRef.current?.isActive() &&
      gaplessPlayerRef.current.getCurrentKey() === targetKey
    ) {
      const resumed = await gaplessPlayerRef.current.resume();
      if (resumed) {
        setIsPlaying(true);
        setIsAudioLoading(false);
        preloadUpcomingAyahs(targetAyah, selectedReciter, currentIteration, currentAyahIteration);
        return;
      }
    }

    const meta = activeMetaRef.current;
    const isSameLoadedAyah =
      Boolean(audio.getAttribute('src')) &&
      meta?.ayahNumber === targetAyah.number &&
      meta?.reciterId === selectedReciter.identifier &&
      !audio.ended &&
      audio.readyState >= 2;

    if (isSameLoadedAyah) {
      try {
        audio.playbackRate = playbackSpeed;
        const promise = audio.play();
        if (promise !== undefined) {
          playPromiseRef.current = promise;
          await promise;
        }
        setIsPlaying(true);
        preloadUpcomingAyahs(targetAyah, selectedReciter, currentIteration, currentAyahIteration);
      } catch {
        playAyah(targetAyah);
      }
    } else {
      playAyah(targetAyah);
    }
  }, [
    activeAyah,
    juzData,
    getActiveAudio,
    echoRemaining,
    clearEchoTimer,
    isPlaying,
    safePause,
    selectedReciter,
    playbackSpeed,
    preloadUpcomingAyahs,
    currentIteration,
    currentAyahIteration,
    playAyah,
  ]);

  // Keep MediaSession metadata, playbackState, and lock-screen controls synchronized
  const playPrevAyahRef = useRef(playPrevAyah);
  const handlePlayPauseRef = useRef(handlePlayPauseToggle);
  const stopPlaybackRef = useRef(stopPlayback);
  const activeAyahRef = useRef(activeAyah);
  const autoScrollRef = useRef(settings.autoScrollToAyah);

  useEffect(() => {
    playPrevAyahRef.current = playPrevAyah;
  }, [playPrevAyah]);

  useEffect(() => {
    handlePlayPauseRef.current = handlePlayPauseToggle;
  }, [handlePlayPauseToggle]);

  useEffect(() => {
    stopPlaybackRef.current = stopPlayback;
  }, [stopPlayback]);

  useEffect(() => {
    activeAyahRef.current = activeAyah;
  }, [activeAyah]);

  useEffect(() => {
    autoScrollRef.current = settings.autoScrollToAyah;
  }, [settings.autoScrollToAyah]);

  useEffect(() => {
    if (activeAyah) {
      updateMediaSessionMetadata(activeAyah, selectedReciter);
    }
  }, [activeAyah, selectedReciter, updateMediaSessionMetadata]);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.playbackState = isPlaying ? 'playing' : activeAyah ? 'paused' : 'none';
    } catch {
      // Ignore unsupported state assignment
    }
  }, [isPlaying, activeAyah]);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession;
    const setHandler = (
      action: MediaSessionAction,
      handler: MediaSessionActionHandler | null
    ) => {
      try {
        ms.setActionHandler(action, handler);
      } catch {
        // Unsupported action on this browser
      }
    };

    setHandler('play', () => {
      if (!isPlayingRef.current) {
        handlePlayPauseRef.current();
      }
    });
    setHandler('pause', () => {
      if (isPlayingRef.current) {
        handlePlayPauseRef.current();
      }
    });
    setHandler('stop', () => {
      stopPlaybackRef.current();
    });
    setHandler('previoustrack', () => {
      playPrevAyahRef.current();
    });
    setHandler('nexttrack', () => {
      playNextAyahRef.current();
    });
    setHandler('seekbackward', (details) => {
      const offset = details.seekOffset || 5;
      if (gaplessPlayerRef.current?.isActive()) {
        gaplessPlayerRef.current.seekBy(-offset);
        return;
      }
      const audio = getActiveAudio();
      audio.currentTime = Math.max(0, audio.currentTime - offset);
    });
    setHandler('seekforward', (details) => {
      const offset = details.seekOffset || 5;
      if (gaplessPlayerRef.current?.isActive()) {
        gaplessPlayerRef.current.seekBy(offset);
        return;
      }
      const audio = getActiveAudio();
      if (Number.isFinite(audio.duration)) {
        audio.currentTime = Math.min(audio.duration, audio.currentTime + offset);
      }
    });

    return () => {
      setHandler('play', null);
      setHandler('pause', null);
      setHandler('stop', null);
      setHandler('previoustrack', null);
      setHandler('nexttrack', null);
      setHandler('seekbackward', null);
      setHandler('seekforward', null);
    };
  }, [getActiveAudio]);

  // Initialize GaplessQuranPlayer once with fresh refs for zero-gap silence-trimmed ayah chaining
  const recordAyahProgressRef = useRef(recordAyahProgress);
  const scrollToAyahRef = useRef(scrollToAyah);
  const preloadUpcomingRef = useRef(preloadUpcomingAyahs);

  useEffect(() => {
    recordAyahProgressRef.current = recordAyahProgress;
  }, [recordAyahProgress]);

  useEffect(() => {
    scrollToAyahRef.current = scrollToAyah;
  }, [scrollToAyah]);

  useEffect(() => {
    preloadUpcomingRef.current = preloadUpcomingAyahs;
  }, [preloadUpcomingAyahs]);

  useEffect(() => {
    if (!supportsGaplessWebAudio()) return;
    const player = new GaplessQuranPlayer({
      onAyahEnded: (_endedAyahNumber, promotedQueued) => {
        if (promotedQueued) {
          const trans = gaplessTransitionRef.current;
          const nextAyah = trans?.nextAyah;
          if (trans && nextAyah) {
            const reciter = selectedReciterRef.current;
            setCurrentIteration(trans.nextIteration);
            setCurrentAyahIteration(trans.nextAyahIteration);
            setActiveAyah(nextAyah);
            setAudioError(null);
            setIsAudioLoading(false);
            setIsPlaying(true);
            recordAyahProgressRef.current(nextAyah);
            updateMediaSessionMetadata(nextAyah, reciter);
            scrollToAyahRef.current(nextAyah.number);
            preloadUpcomingRef.current(
              nextAyah,
              reciter,
              trans.nextIteration,
              trans.nextAyahIteration
            );
            return;
          }
        }
        playNextAyahRef.current();
      },
      onPositionUpdate: (position, duration, rate) => {
        if (
          typeof navigator !== 'undefined' &&
          'mediaSession' in navigator &&
          typeof navigator.mediaSession.setPositionState === 'function' &&
          Number.isFinite(duration) &&
          duration > 0
        ) {
          try {
            navigator.mediaSession.setPositionState({
              duration,
              playbackRate: rate || 1,
              position: Math.min(position, duration),
            });
          } catch {
            // Ignore position state errors
          }
        }
      },
    });
    gaplessPlayerRef.current = player;
    return () => {
      player.stop();
      gaplessPlayerRef.current = null;
    };
  }, [updateMediaSessionMetadata]);

  // Re-sync scroll position to the currently reciting ayah when the user unlocks the screen
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible' && autoScrollRef.current && activeAyahRef.current) {
        ayahRefs.current[activeAyahRef.current.number]?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  const startMemorizationCycle = useCallback(() => {
    if (!juzData || juzData.ayahs.length === 0) return;
    clearEchoTimer();
    const startAyah =
      (rangeStart !== null ? juzData.ayahs.find((a) => a.number === rangeStart) : null) ||
      activeAyah ||
      juzData.ayahs[0];
    if (rangeStart === null) {
      setRangeStart(startAyah.number);
    }
    if (rangeEnd === null) {
      const idx = juzData.ayahs.findIndex((a) => a.number === startAyah.number);
      const endAyah = juzData.ayahs[Math.min(idx + 4, juzData.ayahs.length - 1)];
      setRangeEnd(endAyah.number);
    }
    setCurrentIteration(1);
    setCurrentAyahIteration(1);
    scrollToAyah(startAyah.number);
    playAyah(startAyah);
  }, [juzData, clearEchoTimer, rangeStart, rangeEnd, activeAyah, scrollToAyah, playAyah]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isResizing.current) return;
    const newWidth = Math.max(320, Math.min(window.innerWidth - e.clientX, 680));
    setSidebarWidth(newWidth);
    localStorage.setItem(SIDEBAR_WIDTH_KEY, newWidth.toString());
  }, []);

  const stopResizing = useCallback(() => {
    isResizing.current = false;
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', stopResizing);
  }, [handleMouseMove]);

  const startResizing = (e: React.MouseEvent) => {
    e.preventDefault();
    isResizing.current = true;
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', stopResizing);
  };

  const addToHistory = (query: string) => {
    setSearchHistory((prev) => {
      const filtered = prev.filter((q) => q !== query);
      return [query, ...filtered].slice(0, 6);
    });
  };

  const handleSearch = useCallback(async (query: string) => {
    const trimmed = query.trim();
    const normalized = normalizeArabic(trimmed);
    if (!trimmed || normalized.length < 2) {
      setSearchResults([]);
      setTotalSearchMatches(0);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    setShowResults(true);

    const refMatch = trimmed.match(/^(\d+):(\d+)$/);
    if (refMatch) {
      const result = await fetchAyahByReference(trimmed);
      if (result) {
        setSearchResults([result]);
        setTotalSearchMatches(1);
        addToHistory(trimmed);
        setIsSearching(false);
        return;
      }
    }

    try {
      const results = await searchQuran(trimmed);
      setTotalSearchMatches(results.length);
      setSearchResults(results.slice(0, 40));
      if (results.length > 0) addToHistory(trimmed);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsSearching(false);
    }
  }, []);

  useEffect(() => {
    const normalized = normalizeArabic(searchQuery);
    if (normalized.length < 2) {
      setSearchResults([]);
      setTotalSearchMatches(0);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(() => {
      handleSearch(searchQuery);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery, handleSearch]);

  const handleSearchResultClick = async (result: SearchResult) => {
    setShowResults(false);
    setHighlightTerm(searchQuery);
    setLoading(true);
    setLoadError(null);
    await stopPlayback();

    try {
      const data = await fetchJuz(result.juz);
      setJuzData(data);
      setSelectedJuz(result.juz);
      setViewMode(ViewMode.Reading);
      setRangeStart(null);
      setRangeEnd(null);
      const targetAyah = data.ayahs.find((a) => a.number === result.number);
      if (targetAyah) {
        setActiveAyah(targetAyah);
        setFocusedAyahNumber(targetAyah.number);
        setTimeout(() => {
          ayahRefs.current[targetAyah.number]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          setTimeout(() => setFocusedAyahNumber(null), 3000);
        }, 200);
      }
    } catch {
      setLoadError('تعذر الانتقال إلى الآية المطلوبة. تحقق من الاتصال بالإنترنت.');
    } finally {
      setLoading(false);
    }
  };

  const loadTafsirForAyah = useCallback(
    async (ayah: Ayah, tafsir: Tafsir, targetPage = 1) => {
      const cacheKey = `${tafsir.identifier}:${ayah.number}`;
      if (targetPage === 1 && tafsirCache[cacheKey]) {
        setTafsirError(null);
        return;
      }
      if (targetPage > 1) {
        setTafsirLoadingMore(true);
      } else {
        setTafsirLoading(true);
      }
      setTafsirError(null);
      try {
        const result = await fetchAyahTafsirPage(ayah, tafsir, targetPage);
        setTafsirCache((prev) => ({
          ...prev,
          [cacheKey]:
            targetPage > 1 && prev[cacheKey]
              ? `${prev[cacheKey]}\n\n${result.text}`
              : result.text,
        }));
        setTafsirMetaCache((prev) => ({
          ...prev,
          [cacheKey]: { page: result.page, totalPages: result.totalPages },
        }));
      } catch {
        setTafsirError('تعذر تحميل التفسير لهذه الآية.');
      } finally {
        setTafsirLoading(false);
        setTafsirLoadingMore(false);
      }
    },
    [tafsirCache]
  );

  useEffect(() => {
    if (activeAyah) {
      loadTafsirForAyah(activeAyah, selectedTafsir);
    }
  }, [activeAyah, selectedTafsir, loadTafsirForAyah]);

  const jumpToTargetAyah = async (juzNum: number, ayahNumber?: number) => {
    if (juzNum < 1 || juzNum > 30) return;
    setLoading(true);
    setLoadError(null);
    setSelectedJuz(juzNum);
    setHighlightTerm('');
    setRangeStart(null);
    setRangeEnd(null);
    await stopPlayback();

    try {
      const data = await fetchJuz(juzNum);
      setJuzData(data);
      setViewMode(ViewMode.Reading);

      const savedProg = progress.juzProgress[juzNum];
      const targetNum = ayahNumber ?? savedProg?.lastAyahNumber;
      if (targetNum) {
        const targetAyah = data.ayahs.find((a) => a.number === targetNum);
        if (targetAyah) {
          setActiveAyah(targetAyah);
          setFocusedAyahNumber(targetAyah.number);
          setTimeout(() => {
            ayahRefs.current[targetAyah.number]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            setTimeout(() => setFocusedAyahNumber(null), 3200);
          }, 250);
          return;
        }
      }
      if (data.ayahs.length > 0) {
        setActiveAyah(data.ayahs[0]);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setLoadError('تعذر تحميل بيانات الجزء. يرجى المحاولة مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  const handleJuzSelect = async (num: number) => {
    await jumpToTargetAyah(num);
  };

  const toggleJuzCompleted = (juzNum: number) => {
    setProgress((prev) => {
      const exists = prev.completedJuzs.includes(juzNum);
      const nextCompleted = !exists;
      const shouldAutoArchive =
        nextCompleted &&
        settings.enableArchive &&
        settings.autoArchiveOnComplete &&
        !prev.archivedJuzs.some((a) => a.juz === juzNum);
      const existingArch = prev.archivedJuzs.find((a) => a.juz === juzNum);
      const nextArchived = existingArch ? true : shouldAutoArchive;
      const now = Date.now();
      const prog = prev.juzProgress[juzNum];

      if (authUser) {
        upsertCloudJuzState(
          authUser.uid,
          juzNum,
          {
            completed: nextCompleted,
            completedAt: nextCompleted ? now : 0,
            archived: nextArchived,
            archivedAt: existingArch ? existingArch.archivedAt : shouldAutoArchive ? now : 0,
            lastIndex: prog?.lastIndex ?? 0,
            total: prog?.total ?? 0,
            lastAyahNumber: prog?.lastAyahNumber ?? 0,
            lastSurahName: prog?.lastSurahName ?? '',
            lastNumberInSurah: prog?.lastNumberInSurah ?? 0,
          },
          'status'
        ).catch((err) => console.error('Cloud completion sync error:', err));
      }

      if (exists) {
        return {
          ...prev,
          completedJuzs: prev.completedJuzs.filter((id) => id !== juzNum),
        };
      }

      return {
        ...prev,
        completedJuzs: [...prev.completedJuzs, juzNum],
        archivedJuzs: shouldAutoArchive
          ? [{ juz: juzNum, archivedAt: now, completedAt: now }, ...prev.archivedJuzs]
          : prev.archivedJuzs,
      };
    });
  };

  const handleSignInWithGoogle = async (
    signupOptions?: SignupOnboardingOptions,
    rememberMe = true
  ) => {
    setAuthBusy(true);
    setAuthError(null);
    pendingSignupRef.current = signupOptions ?? null;
    try {
      await setPersistence(
        auth,
        rememberMe ? authPersistenceLocal : authPersistenceSession
      );
      await signInWithPopup(auth, googleProvider);
      try {
        if (rememberMe) localStorage.setItem(REMEMBER_SESSION_KEY, 'cloud');
        else localStorage.removeItem(REMEMBER_SESSION_KEY);
      } catch {
        // Ignore storage errors
      }
      setShowAccountModal(false);
      setShowAuthPage(false);
      setShowLandingPage(false);
    } catch (err: any) {
      pendingSignupRef.current = null;
      const code = err?.code as string | undefined;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return;
      }
      if (code === 'auth/popup-blocked') {
        setAuthError('المتصفح منع نافذة تسجيل الدخول. يرجى السماح بالنوافذ المنبثقة ثم المحاولة مرة أخرى.');
      } else if (code === 'auth/unauthorized-domain') {
        const host = typeof window !== 'undefined' ? window.location.hostname : '';
        setAuthError(
          `النطاق (${host}) غير مضاف في النطاقات المصرح بها (Authorized domains) داخل إعدادات Authentication في Firebase.`
        );
      } else if (code === 'auth/network-request-failed') {
        setAuthError('تعذر الاتصال بالإنترنت لإتمام تسجيل الدخول عبر Google.');
      } else {
        setAuthError('تعذر تسجيل الدخول عبر Google. يرجى المحاولة مرة أخرى.');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signOut(auth);
      try {
        localStorage.removeItem(REMEMBER_SESSION_KEY);
      } catch {
        // Ignore storage errors
      }
      setShowAccountModal(false);
      setHasEnteredAppAsGuest(false);
      setShowLandingPage(false);
      setShowAuthPage(true);
    } catch {
      setAuthError('تعذر تسجيل الخروج حالياً.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleContinueAsGuest = (profileId?: string, rememberMe = true) => {
    if (profileId && profileId !== activeLocalProfileId) {
      resetTransientViewForUserSwitch();
      saveLocalProfilesRegistry(profileId, localProfiles);
      setActiveLocalProfileId(profileId);
      const nextBundle = loadLocalScopedBundle(`local_${profileId}`);
      applyBundleToState(nextBundle);
      loadedScopeRef.current = `local_${profileId}`;
    }
    try {
      if (rememberMe) localStorage.setItem(REMEMBER_SESSION_KEY, 'guest');
      else localStorage.removeItem(REMEMBER_SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
    setHasEnteredAppAsGuest(true);
    setShowAuthPage(false);
    setShowLandingPage(false);
  };

  const handleSelectLocalProfile = (profileId: string) => {
    if (profileId === activeLocalProfileId) return;
    resetTransientViewForUserSwitch();
    saveLocalProfilesRegistry(profileId, localProfiles);
    setActiveLocalProfileId(profileId);
    const nextBundle = loadLocalScopedBundle(`local_${profileId}`);
    applyBundleToState(nextBundle);
    loadedScopeRef.current = `local_${profileId}`;
    setShowAccountModal(false);
  };

  const handleCreateLocalProfile = (name: string) => {
    const clean = name.trim().slice(0, 32);
    if (!clean) return;
    const newProfile: LocalProfile = {
      id: `reader_${Date.now()}`,
      name: clean,
      createdAt: Date.now(),
    };
    const nextProfiles = [...localProfiles, newProfile];
    setLocalProfiles(nextProfiles);
    saveLocalProfilesRegistry(newProfile.id, nextProfiles);
    resetTransientViewForUserSwitch();
    setActiveLocalProfileId(newProfile.id);
    const freshBundle = createDefaultBundle();
    saveLocalScopedBundle(`local_${newProfile.id}`, freshBundle);
    applyBundleToState(freshBundle);
    loadedScopeRef.current = `local_${newProfile.id}`;
  };

  const handleCreateLocalProfileAndEnter = (name: string, rememberMe = true) => {
    handleCreateLocalProfile(name);
    try {
      if (rememberMe) localStorage.setItem(REMEMBER_SESSION_KEY, 'guest');
      else localStorage.removeItem(REMEMBER_SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
    setHasEnteredAppAsGuest(true);
    setShowAuthPage(false);
    setShowLandingPage(false);
  };

  const handleDeleteLocalProfile = (profileId: string) => {
    if (profileId === 'guest_default' || localProfiles.length <= 1) return;
    const nextProfiles = localProfiles.filter((p) => p.id !== profileId);
    deleteLocalScopedBundle(`local_${profileId}`);
    const nextActiveId =
      activeLocalProfileId === profileId ? nextProfiles[0].id : activeLocalProfileId;
    setLocalProfiles(nextProfiles);
    saveLocalProfilesRegistry(nextActiveId, nextProfiles);
    if (activeLocalProfileId === profileId) {
      resetTransientViewForUserSwitch();
      setActiveLocalProfileId(nextActiveId);
      const nextBundle = loadLocalScopedBundle(`local_${nextActiveId}`);
      applyBundleToState(nextBundle);
      loadedScopeRef.current = `local_${nextActiveId}`;
    }
  };

  // Tadabbur Assistant actions
  const sendTadabburQuestion = async (questionText: string) => {
    const clean = questionText.trim();
    if (!clean || assistantLoading) return;

    setAssistantError(null);
    setAssistantMessages((prev) => [...prev, { role: 'user', text: clean }]);
    setAssistantInput('');
    setAssistantLoading(true);

    try {
      const response = await fetch('/api/tadabbur', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: clean,
          ayahText: activeAyah?.text,
          surahName: activeAyah?.surah.name,
          ayahNumber: activeAyah?.numberInSurah,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setAssistantError(data.error || 'تعذر الحصول على إجابة.');
      } else {
        setAssistantMessages((prev) => [...prev, { role: 'assistant', text: data.answer }]);
      }
    } catch {
      setAssistantError('تعذر الاتصال بالخادم. يرجى المحاولة مرة أخرى.');
    } finally {
      setAssistantLoading(false);
    }
  };

  const SpeechRecognitionCtor =
    typeof window !== 'undefined'
      ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      : null;

  const toggleVoiceDictation = () => {
    if (!SpeechRecognitionCtor) return;
    if (isDictating) {
      recognitionRef.current?.stop();
      setIsDictating(false);
      return;
    }
    const recognition = new SpeechRecognitionCtor();
    recognition.lang = 'ar-SA';
    recognition.interimResults = false;
    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) {
        setAssistantInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    recognition.onerror = () => setIsDictating(false);
    recognition.onend = () => setIsDictating(false);
    recognitionRef.current = recognition;
    setIsDictating(true);
    recognition.start();
  };

  const speedOptions = [0.5, 0.75, 1, 1.25, 1.5, 2];
  const currentTafsirKey = activeAyah ? `${selectedTafsir.identifier}:${activeAyah.number}` : '';
  const currentTafsirText = currentTafsirKey ? tafsirCache[currentTafsirKey] : '';
  const currentTafsirMeta = currentTafsirKey ? tafsirMetaCache[currentTafsirKey] : undefined;
  const isCurrentJuzCompleted = selectedJuz !== null && progress.completedJuzs.includes(selectedJuz);
  const matchedHeaderSurahs = searchQuery.trim() ? searchSurahs(searchQuery).slice(0, 6) : [];
  const filteredBrowseSurahs = surahFilterQuery.trim() ? searchSurahs(surahFilterQuery) : SURAHS;

  if (!authReady) {
    return (
      <div
        dir="rtl"
        className="min-h-screen flex flex-col items-center justify-center gap-3 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
      >
        <Loader2 className="w-8 h-8 animate-spin text-emerald-700 dark:text-emerald-400" />
        <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
          جاري التحقق من الحساب...
        </p>
      </div>
    );
  }

  if (showAuthPage) {
    return (
      <AuthPage
        authUser={authUser}
        profileDisplayName={cloudDisplayName}
        authBusy={authBusy}
        authError={authError}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        onSignInWithGoogle={handleSignInWithGoogle}
        onSignOut={handleSignOut}
        onContinueAsGuest={handleContinueAsGuest}
        onCreateLocalProfileAndEnter={handleCreateLocalProfileAndEnter}
        onReturnToLanding={() => {
          setShowAuthPage(false);
          setShowLandingPage(true);
        }}
        onReturnToApp={
          authUser || hasEnteredAppAsGuest
            ? () => {
                setShowAuthPage(false);
                setShowLandingPage(false);
              }
            : undefined
        }
        localProfiles={localProfiles}
        activeLocalProfileId={activeLocalProfileId}
      />
    );
  }

  if (showLandingPage) {
    return (
      <LandingPage
        authUser={authUser}
        profileDisplayName={cloudDisplayName}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        onOpenAuth={() => {
          setShowLandingPage(false);
          setShowAuthPage(true);
        }}
        onEnterApp={() => {
          if (!authUser) setHasEnteredAppAsGuest(true);
          setShowLandingPage(false);
          setShowAuthPage(false);
        }}
      />
    );
  }

  if (!authUser && !hasEnteredAppAsGuest) {
    return (
      <AuthPage
        authUser={authUser}
        profileDisplayName={cloudDisplayName}
        authBusy={authBusy}
        authError={authError}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        onSignInWithGoogle={handleSignInWithGoogle}
        onSignOut={handleSignOut}
        onContinueAsGuest={handleContinueAsGuest}
        onCreateLocalProfileAndEnter={handleCreateLocalProfileAndEnter}
        onReturnToLanding={() => {
          setShowAuthPage(false);
          setShowLandingPage(true);
        }}
        localProfiles={localProfiles}
        activeLocalProfileId={activeLocalProfileId}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-950 transition-colors">
      <header className="bg-emerald-800 dark:bg-emerald-950 text-white border-b border-emerald-700/40 dark:border-emerald-900 sticky top-0 z-50">
        <div className="container mx-auto px-2.5 sm:px-4 py-1.5 sm:py-2.5 flex flex-wrap gap-y-1.5 gap-x-2 sm:gap-3 justify-between items-center">
          <button
            type="button"
            onClick={() => setViewMode(ViewMode.JuzList)}
            className="flex items-center gap-1.5 sm:gap-2.5 cursor-pointer text-right shrink-0"
          >
            <BrandLogo size="sm" className="!w-7 !h-7 sm:!w-9 sm:!h-9" />
            <span className="text-[15px] sm:text-xl font-bold whitespace-nowrap leading-none">
              مصحف الأجزاء
            </span>
          </button>

          <div
            className={`${
              mobileSearchOpen ? 'block w-full order-3 md:order-none' : 'hidden'
            } md:block md:flex-1 md:max-w-md relative md:mx-2`}
            ref={searchContainerRef}
          >
            <div className="relative">
              <input
                ref={headerSearchInputRef}
                type="text"
                placeholder="ابحث عن سورة أو كلمة أو مرجع آية (2:255)..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowResults(true);
                }}
                onFocus={() => {
                  prefetchSearchIndex();
                  setShowResults(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && normalizeArabic(searchQuery).length >= 2) {
                    handleSearch(searchQuery);
                  } else if (e.key === 'Escape') {
                    setShowResults(false);
                    setMobileSearchOpen(false);
                  }
                }}
                className="w-full bg-emerald-900/60 dark:bg-slate-900/80 border border-emerald-600/80 dark:border-slate-700 rounded-full py-2 pl-10 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 placeholder-emerald-100/70 text-right text-white transition-all"
                dir="rtl"
                aria-label="بحث في القرآن الكريم"
              />
              <SearchIcon className="absolute right-3.5 top-2.5 text-emerald-300 w-4 h-4 pointer-events-none" aria-hidden="true" />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSearchResults([]);
                    setTotalSearchMatches(0);
                    setShowResults(false);
                  }}
                  className="absolute left-3 top-2.5 text-emerald-200 hover:text-white transition-colors"
                  aria-label="مسح البحث"
                >
                  <X size={16} />
                </button>
              )}
              {isSearching && (
                <div className="absolute left-9 top-2.5 w-4 h-4 border-2 border-emerald-300 border-t-transparent rounded-full animate-spin" />
              )}
            </div>

            {showResults && (
              <div className="absolute top-full left-0 right-0 mt-2 rounded-2xl shadow-2xl border overflow-hidden z-[100] bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100">
                {normalizeArabic(searchQuery).length < 2 && matchedHeaderSurahs.length === 0 ? (
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400">
                        <Clock size={13} /> سجل البحث
                      </span>
                      <div className="flex items-center gap-2">
                        {searchHistory.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setSearchHistory([])}
                            className="text-xs text-red-600 dark:text-red-400 hover:underline flex items-center gap-1"
                          >
                            <Trash2 size={12} /> مسح
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setShowResults(false)}
                          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
                          aria-label="إغلاق"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                    {searchHistory.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {searchHistory.map((q) => (
                          <button
                            key={q}
                            type="button"
                            onClick={() => {
                              setSearchQuery(q);
                              handleSearch(q);
                            }}
                            className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 rounded-lg text-xs font-medium transition-colors"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 dark:text-slate-400">اكتب كلمة أو مرجع سورة:آية للبحث...</p>
                    )}
                  </div>
                ) : (
                  <>
                    <div className="bg-slate-50 dark:bg-slate-800/70 px-4 py-2 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                      <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 font-bold">
                        <span>نتائج البحث</span>
                        <span>·</span>
                        <span className="text-emerald-700 dark:text-emerald-400 tabular-nums">
                          {isSearching
                            ? 'جاري البحث...'
                            : totalSearchMatches > searchResults.length
                            ? `عرض ${searchResults.length} من ${totalSearchMatches} نتيجة`
                            : `${totalSearchMatches} نتيجة`}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowResults(false)}
                        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-full"
                        aria-label="إغلاق النتائج"
                      >
                        <X size={16} />
                      </button>
                    </div>
                    <div className="max-h-[60vh] overflow-y-auto custom-scrollbar">
                      {matchedHeaderSurahs.length > 0 && (
                        <div className="border-b border-slate-200 dark:border-slate-700 bg-emerald-50/50 dark:bg-emerald-950/20">
                          <div className="px-4 py-2 text-[11px] font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5 border-b border-emerald-100 dark:border-emerald-900/40">
                            <BookOpen size={13} />
                            <span>السور المطابقة</span>
                          </div>
                          {matchedHeaderSurahs.map((surah) => (
                            <button
                              key={`surah-${surah.number}`}
                              type="button"
                              onClick={() => {
                                setShowResults(false);
                                jumpToTargetAyah(surah.startJuz, surah.startAyahNumber);
                              }}
                              className="w-full text-right px-4 py-2.5 border-b last:border-0 border-emerald-100/70 dark:border-emerald-900/30 hover:bg-emerald-100/70 dark:hover:bg-emerald-900/40 transition-colors flex flex-wrap items-center justify-between gap-2 sm:gap-3"
                            >
                              <div className="flex items-center gap-2.5">
                                <span className="w-7 h-7 rounded-lg bg-emerald-700 text-white text-xs font-bold flex items-center justify-center tabular-nums shrink-0">
                                  {surah.number}
                                </span>
                                <span className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
                                  {surah.name}
                                </span>
                              </div>
                              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium whitespace-nowrap shrink-0">
                                {surah.revelationType} · {surah.ayahCount} آية · الجزء {surah.startJuz}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                      {isSearching && searchResults.length === 0 ? (
                        <div className="p-8 text-center text-slate-500 dark:text-slate-400 flex flex-col items-center gap-2">
                          <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
                          <p className="text-xs font-medium">جاري البحث في آيات القرآن الكريم...</p>
                        </div>
                      ) : searchResults.length > 0 ? (
                        searchResults.map((result) => (
                          <button
                            key={`${result.number}-${result.numberInSurah}`}
                            type="button"
                            onClick={() => handleSearchResultClick(result)}
                            className="w-full text-right p-4 border-b last:border-0 border-slate-100 dark:border-slate-800 hover:bg-emerald-50 dark:hover:bg-slate-800 transition-colors flex flex-col gap-1.5"
                          >
                            <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 font-bold">
                              <span className="text-emerald-800 dark:text-emerald-400">{result.surah.name}</span>
                              <span>
                                آية {result.numberInSurah} · الجزء {result.juz}
                              </span>
                            </div>
                            <p className="quran-text text-lg leading-snug text-slate-900 dark:text-slate-100">
                              <HighlightedText text={result.text} term={searchQuery} />
                            </p>
                          </button>
                        ))
                      ) : matchedHeaderSurahs.length === 0 ? (
                        <div className="p-10 text-center text-slate-500 dark:text-slate-400">
                          <SearchIcon className="w-10 h-10 mx-auto mb-3 opacity-30" />
                          <p className="text-sm font-medium">لم يتم العثور على نتائج مطابقة</p>
                        </div>
                      ) : null}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <PWAInstallButton variant="header" />
            {!authUser && (
              <button
                type="button"
                onClick={() => setShowAuthPage(true)}
                className="px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg bg-emerald-900/70 hover:bg-emerald-900 border border-emerald-500/50 text-white transition-colors flex items-center gap-1 text-[11px] sm:text-xs font-bold whitespace-nowrap"
                title="تسجيل الدخول أو إنشاء حساب بحساب Google"
              >
                <LogIn size={14} />
                <span className="whitespace-nowrap">دخول</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowAccountModal(true)}
              className="p-1.5 sm:px-3 sm:py-2 rounded-lg bg-emerald-900/60 hover:bg-emerald-900 text-emerald-50 transition-colors flex items-center gap-1.5 text-xs font-bold whitespace-nowrap"
              title="حسابات القراء وعزل البيانات"
              aria-label="الحسابات"
            >
              {authUser?.photoURL ? (
                <img
                  src={authUser.photoURL}
                  alt={cloudDisplayName || authUser.displayName || 'المستخدم'}
                  className="w-4 h-4 sm:w-5 sm:h-5 rounded-full"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <Users size={15} />
              )}
              <span className="hidden md:inline max-w-[110px] truncate">
                {authUser
                  ? (cloudDisplayName || authUser.displayName)?.split(' ')[0] || 'حسابي'
                  : localProfiles.find((p) => p.id === activeLocalProfileId)?.name || 'الحسابات'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setShowAssistant((prev) => !prev)}
              className={`p-1.5 sm:px-3 sm:py-2 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-bold whitespace-nowrap ${
                showAssistant
                  ? 'bg-white text-emerald-900'
                  : 'bg-emerald-900/60 hover:bg-emerald-900 text-emerald-50'
              }`}
              title="المساعد التدبري"
              aria-label="المساعد التدبري"
            >
              <Sparkles size={15} />
              <span className="hidden lg:inline">المساعد</span>
            </button>
            <button
              type="button"
              onClick={() => setShowPrayerTimes(true)}
              className="hidden md:flex px-3.5 py-2 rounded-xl bg-white text-emerald-950 hover:bg-emerald-50 border border-emerald-200 shadow-sm transition-colors items-center gap-1.5 text-xs font-bold whitespace-nowrap shrink-0"
              title="مواقيت الصلوات الخمس"
              aria-label="مواقيت الصلاة"
            >
              <Clock size={16} className="text-emerald-700" />
              <span>مواقيت الصلاة</span>
            </button>
            <button
              type="button"
              onClick={() => setShowSettings(true)}
              className="hidden md:flex px-3.5 py-2 rounded-xl bg-white text-emerald-950 hover:bg-emerald-50 border border-emerald-200 shadow-sm transition-colors items-center gap-1.5 text-xs font-bold whitespace-nowrap shrink-0"
              title="الإعدادات"
              aria-label="الإعدادات"
            >
              <Settings size={16} className="text-emerald-700" />
              <span>الإعدادات</span>
            </button>
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              className={`p-1.5 sm:p-2 rounded-lg transition-colors ${
                darkMode
                  ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                  : 'bg-emerald-900/60 hover:bg-emerald-900 text-emerald-50'
              }`}
              title={darkMode ? 'الوضع الفاتح' : 'الوضع المظلم'}
              aria-label={darkMode ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع المظلم'}
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>

          <div className="flex md:hidden items-center gap-1.5 w-full order-2">
            <button
              type="button"
              onClick={() => setShowPrayerTimes(true)}
              className="flex-1 py-1 px-2 rounded-lg bg-white text-emerald-950 hover:bg-emerald-50 border border-emerald-200/90 shadow-xs transition-colors flex items-center justify-center gap-1.5 text-[12px] font-bold whitespace-nowrap leading-tight"
              title="مواقيت الصلوات الخمس"
              aria-label="مواقيت الصلاة"
            >
              <Clock size={14} className="text-emerald-700 shrink-0" />
              <span>مواقيت الصلاة</span>
            </button>
            <button
              type="button"
              onClick={() => setShowSettings(true)}
              className="flex-1 py-1 px-2 rounded-lg bg-white text-emerald-950 hover:bg-emerald-50 border border-emerald-200/90 shadow-xs transition-colors flex items-center justify-center gap-1.5 text-[12px] font-bold whitespace-nowrap leading-tight"
              title="الإعدادات"
              aria-label="الإعدادات"
            >
              <Settings size={14} className="text-emerald-700 shrink-0" />
              <span>الإعدادات</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileSearchOpen((prev) => {
                  const next = !prev;
                  if (next) {
                    setTimeout(() => headerSearchInputRef.current?.focus(), 60);
                  } else {
                    setShowResults(false);
                  }
                  return next;
                });
              }}
              className={`py-1 px-2.5 rounded-lg border transition-colors flex items-center justify-center gap-1 text-[12px] font-bold whitespace-nowrap shrink-0 leading-tight ${
                mobileSearchOpen
                  ? 'bg-emerald-100 text-emerald-950 border-emerald-300'
                  : 'bg-emerald-900/75 hover:bg-emerald-900 text-white border-emerald-500/60'
              }`}
              title="البحث في القرآن"
              aria-label="البحث في القرآن"
            >
              {mobileSearchOpen ? <X size={14} /> : <SearchIcon size={14} />}
              <span>بحث</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-grow relative">
        {activeAyah && viewMode === ViewMode.Reading && (
          <aside
            style={{ width: isDesktop ? `${sidebarWidth}px` : undefined }}
            className={`fixed z-[45] flex flex-col bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 transition-all duration-200 ${
              isDesktop
                ? 'right-0 bottom-0 top-[62px] border-l shadow-xl'
                : `inset-x-0 bottom-0 top-auto w-full rounded-t-3xl border-t shadow-[0_-10px_30px_rgba(0,0,0,0.18)] ${
                    mobilePanelCollapsed ? 'h-auto' : 'h-[40dvh] max-h-[42dvh]'
                  }`
            }`}
          >
            <div className="flex flex-col h-full min-h-0">
              {!isDesktop && (
                <button
                  type="button"
                  onClick={() => setMobilePanelCollapsed((prev) => !prev)}
                  className="w-full pt-2.5 pb-1 flex flex-col items-center justify-center gap-1 md:hidden cursor-pointer group focus:outline-none"
                  aria-label={mobilePanelCollapsed ? 'توسيع لوحة التلاوة والتفسير' : 'طي لوحة التلاوة والتفسير'}
                >
                  <span className="w-12 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700 group-hover:bg-emerald-500/70 transition-colors" />
                </button>
              )}
              <div className="px-3 py-2 md:p-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 gap-2 shrink-0">
                <div className="flex flex-col min-w-0">
                  <h3 className="text-sm md:text-base font-bold text-emerald-800 dark:text-emerald-400 leading-snug">
                    {activeAyah.surah.name}
                  </h3>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    الآية {activeAyah.numberInSurah} · الجزء {activeAyah.juz}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {!isDesktop && mobilePanelCollapsed && (
                    <>
                      <button
                        type="button"
                        onClick={handlePlayPauseToggle}
                        className="p-2 rounded-xl bg-emerald-700 text-white hover:bg-emerald-800 active:scale-95 transition-all"
                        aria-label={isPlaying || echoRemaining !== null ? 'إيقاف مؤقت' : 'تشغيل التلاوة'}
                      >
                        {isPlaying || echoRemaining !== null ? <Pause size={15} /> : <Play size={15} />}
                      </button>
                      <div className="flex items-center gap-0.5 px-1 py-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                        <button
                          type="button"
                          onClick={() => setFontSize((s) => Math.max(18, s - 2))}
                          className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700"
                          aria-label="تصغير الخط"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="text-[11px] font-bold px-1 tabular-nums">{fontSize}</span>
                        <button
                          type="button"
                          onClick={() => setFontSize((s) => Math.min(64, s + 2))}
                          className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700"
                          aria-label="تكبير الخط"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </>
                  )}
                  {settings.enableBookmarks && (!mobilePanelCollapsed || isDesktop) && (
                    <button
                      type="button"
                      onClick={() => toggleBookmarkForAyah(activeAyah)}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-colors ${
                        progress.bookmarks.some(
                          (b) => b.id === `${activeAyah.juz}:${activeAyah.number}`
                        )
                          ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-400 text-amber-800 dark:text-amber-300'
                          : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200/70'
                      }`}
                      title="خزن موضع الوصول للرجوع إلى هذه الآية لاحقاً"
                    >
                      {progress.bookmarks.some(
                        (b) => b.id === `${activeAyah.juz}:${activeAyah.number}`
                      ) ? (
                        <BookmarkCheck size={14} />
                      ) : (
                        <Bookmark size={14} />
                      )}
                      <span className="hidden sm:inline">
                        {progress.bookmarks.some(
                          (b) => b.id === `${activeAyah.juz}:${activeAyah.number}`
                        )
                          ? 'محفوظة'
                          : 'خزن الوصول'}
                      </span>
                    </button>
                  )}
                  {!isDesktop && (
                    <button
                      type="button"
                      onClick={() => setMobilePanelCollapsed((prev) => !prev)}
                      className="px-2.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 text-xs font-bold flex items-center gap-1 active:scale-95 transition-all"
                      aria-label={mobilePanelCollapsed ? 'توسيع لوحة التفسير والتحكم' : 'طي اللوحة لتوسيع المصحف'}
                      title={mobilePanelCollapsed ? 'توسيع اللوحة' : 'طي اللوحة'}
                    >
                      {mobilePanelCollapsed ? (
                        <>
                          <ChevronUp size={15} />
                          <span>توسيع</span>
                        </>
                      ) : (
                        <>
                          <ChevronDown size={15} />
                          <span>طي</span>
                        </>
                      )}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      stopPlayback();
                      setActiveAyah(null);
                    }}
                    className="p-2 rounded-xl hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400 text-slate-500 dark:text-slate-300 transition-colors"
                    aria-label="إغلاق لوحة التلاوة والتفسير"
                    title="إغلاق اللوحة"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>
              {bookmarkFeedback && (!mobilePanelCollapsed || isDesktop) && (
                <div className="px-4 py-1.5 bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-900/50 text-amber-800 dark:text-amber-200 text-xs font-bold text-center">
                  {bookmarkFeedback}
                </div>
              )}

              <div
                className={`flex-grow overflow-y-auto p-3.5 md:p-4 custom-scrollbar text-right space-y-3.5 md:space-y-4 ${
                  !isDesktop && mobilePanelCollapsed ? 'hidden' : 'block'
                }`}
              >
                <div className="p-3.5 bg-slate-100 dark:bg-slate-800/70 rounded-2xl space-y-3 border border-slate-200 dark:border-slate-700">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label
                        htmlFor="reciter-select"
                        className="text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1"
                      >
                        <User size={12} /> القارئ
                      </label>
                      <select
                        id="reciter-select"
                        className="w-full text-xs p-2 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700"
                        value={selectedReciter.identifier}
                        onChange={(e) => handleReciterChange(e.target.value)}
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
                        htmlFor="speed-select"
                        className="text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1"
                      >
                        <FastForward size={12} /> السرعة
                      </label>
                      <select
                        id="speed-select"
                        className="w-full text-xs p-2 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 tabular-nums"
                        value={playbackSpeed}
                        onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
                      >
                        {speedOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}x
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {audioError && (
                    <div className="p-2.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 rounded-xl text-red-700 dark:text-red-300 text-xs flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5">
                        <AlertCircle size={14} className="shrink-0" />
                        {audioError}
                      </span>
                      <button
                        type="button"
                        onClick={() => playAyah(activeAyah)}
                        className="px-2.5 py-1 rounded-lg bg-red-700 text-white font-bold shrink-0 hover:bg-red-800"
                      >
                        إعادة المحاولة
                      </button>
                    </div>
                  )}

                  {echoRemaining !== null && (
                    <div className="p-2.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl flex items-center justify-between text-xs">
                      <span className="font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5 tabular-nums">
                        <Timer size={14} /> وقت الترديد: {echoRemaining} ث
                      </span>
                      <button
                        type="button"
                        onClick={skipEchoPause}
                        className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold flex items-center gap-1"
                      >
                        <SkipForward size={12} /> تخطي
                      </button>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={playPrevAyah}
                      className="p-2.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors text-slate-700 dark:text-slate-200"
                      aria-label="الآية السابقة"
                      title="الآية السابقة"
                    >
                      <ChevronRight size={22} />
                    </button>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={stopPlayback}
                        className="p-2.5 bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 rounded-full hover:bg-red-200 dark:hover:bg-red-900/60 transition-colors"
                        aria-label="إيقاف التلاوة"
                        title="إيقاف"
                      >
                        <Square size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={handlePlayPauseToggle}
                        className={`p-4 rounded-full shadow-md transition-transform active:scale-95 ${
                          isPlaying || echoRemaining !== null
                            ? 'bg-amber-600 hover:bg-amber-700 text-white'
                            : 'bg-emerald-700 hover:bg-emerald-800 text-white'
                        }`}
                        aria-label={isPlaying || echoRemaining !== null ? 'إيقاف مؤقت' : 'تشغيل التلاوة'}
                        title={isPlaying || echoRemaining !== null ? 'إيقاف مؤقت' : 'تشغيل'}
                      >
                        {isAudioLoading ? (
                          <Loader2 size={24} className="animate-spin" />
                        ) : isPlaying || echoRemaining !== null ? (
                          <Pause size={24} />
                        ) : (
                          <Play size={24} />
                        )}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={playNextAyah}
                      className="p-2.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors text-slate-700 dark:text-slate-200"
                      aria-label="الآية التالية"
                      title="الآية التالية"
                    >
                      <ChevronLeft size={22} />
                    </button>
                  </div>
                </div>

                {/* Mode Switch: Listening vs Memorization */}
                <div className="flex p-1 bg-slate-200 dark:bg-slate-800 rounded-xl">
                  <button
                    type="button"
                    onClick={() => {
                      clearEchoTimer();
                      setActivePattern('listening');
                      setCurrentIteration(1);
                      setCurrentAyahIteration(1);
                    }}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-colors ${
                      activePattern === 'listening'
                        ? 'bg-white dark:bg-slate-700 shadow-sm text-emerald-700 dark:text-emerald-300'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Headphones size={14} /> استماع
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      clearEchoTimer();
                      setActivePattern('memorization');
                      setCurrentIteration(1);
                      setCurrentAyahIteration(1);
                      if (juzData && juzData.ayahs.length > 0 && (rangeStart === null || rangeEnd === null)) {
                        const baseAyah = activeAyah || juzData.ayahs[0];
                        const idx = juzData.ayahs.findIndex((a) => a.number === baseAyah.number);
                        const safeIdx = idx >= 0 ? idx : 0;
                        const endAyah = juzData.ayahs[Math.min(safeIdx + 4, juzData.ayahs.length - 1)];
                        setRangeStart(baseAyah.number);
                        setRangeEnd(endAyah.number);
                      }
                    }}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-colors ${
                      activePattern === 'memorization'
                        ? 'bg-white dark:bg-slate-700 shadow-sm text-emerald-700 dark:text-emerald-300'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Target size={14} /> وضع الحفظ
                  </button>
                </div>

                {activePattern === 'listening' ? (
                  <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => setRepeatMode('juz')}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1 transition-colors ${
                        repeatMode === 'juz'
                          ? 'bg-white dark:bg-slate-700 text-emerald-800 dark:text-emerald-300 font-bold shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <Repeat size={13} /> متصل
                    </button>
                    <button
                      type="button"
                      onClick={() => setRepeatMode('single')}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1 transition-colors ${
                        repeatMode === 'single'
                          ? 'bg-white dark:bg-slate-700 text-emerald-800 dark:text-emerald-300 font-bold shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <Repeat1 size={13} /> الآية
                    </button>
                    <button
                      type="button"
                      onClick={() => setRepeatMode('none')}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-medium transition-colors ${
                        repeatMode === 'none'
                          ? 'bg-white dark:bg-slate-700 text-emerald-800 dark:text-emerald-300 font-bold shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      بدون تكرار
                    </button>
                  </div>
                ) : (
                  (() => {
                    const ayahsList = juzData?.ayahs ?? [];
                    const startIdx = rangeStart !== null ? ayahsList.findIndex((a) => a.number === rangeStart) : -1;
                    const endIdx = rangeEnd !== null ? ayahsList.findIndex((a) => a.number === rangeEnd) : -1;
                    const normalizedStartIdx = startIdx !== -1 && endIdx !== -1 ? Math.min(startIdx, endIdx) : startIdx;
                    const normalizedEndIdx = startIdx !== -1 && endIdx !== -1 ? Math.max(startIdx, endIdx) : endIdx;
                    const rangeCount =
                      normalizedStartIdx >= 0 && normalizedEndIdx >= normalizedStartIdx
                        ? normalizedEndIdx - normalizedStartIdx + 1
                        : 0;

                    return (
                      <div className="p-3.5 bg-emerald-50/70 dark:bg-emerald-950/25 rounded-2xl border border-emerald-200 dark:border-emerald-900/50 space-y-3.5">
                        {/* 1. Range Selection */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-emerald-900 dark:text-emerald-300">نطاق الحفظ</span>
                            <div className="flex items-center gap-2">
                              {rangeCount > 0 && (
                                <span className="text-emerald-800 dark:text-emerald-400 font-medium tabular-nums">
                                  {rangeCount} {rangeCount === 1 ? 'آية' : rangeCount <= 10 ? 'آيات' : 'آية'}
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  setRangeStart(activeAyah.number);
                                  setRangeEnd(activeAyah.number);
                                  setCurrentIteration(1);
                                  setCurrentAyahIteration(1);
                                }}
                                className="text-emerald-700 dark:text-emerald-400 hover:underline font-medium"
                              >
                                الآية الحالية فقط
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                              <div className="flex items-center justify-between">
                                <label htmlFor="range-start-select" className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                                  من الآية
                                </label>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setRangeStart(activeAyah.number);
                                    if (rangeEnd !== null && activeAyah.number > rangeEnd) {
                                      setRangeEnd(activeAyah.number);
                                    }
                                    setCurrentIteration(1);
                                    setCurrentAyahIteration(1);
                                  }}
                                  className="text-[11px] text-emerald-700 dark:text-emerald-400 hover:underline font-medium"
                                >
                                  الحالية
                                </button>
                              </div>
                              <select
                                id="range-start-select"
                                value={rangeStart ?? ''}
                                onChange={(e) => {
                                  const val = Number(e.target.value);
                                  setRangeStart(val);
                                  if (rangeEnd === null || val > rangeEnd) {
                                    setRangeEnd(val);
                                  }
                                  setCurrentIteration(1);
                                  setCurrentAyahIteration(1);
                                }}
                                className="w-full text-xs p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                              >
                                {ayahsList.map((a) => (
                                  <option key={a.number} value={a.number}>
                                    {a.surah.name} : {a.numberInSurah}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div className="space-y-1">
                              <div className="flex items-center justify-between">
                                <label htmlFor="range-end-select" className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                                  إلى الآية
                                </label>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setRangeEnd(activeAyah.number);
                                    if (rangeStart === null || activeAyah.number < rangeStart) {
                                      setRangeStart(activeAyah.number);
                                    }
                                    setCurrentIteration(1);
                                    setCurrentAyahIteration(1);
                                  }}
                                  className="text-[11px] text-emerald-700 dark:text-emerald-400 hover:underline font-medium"
                                >
                                  الحالية
                                </button>
                              </div>
                              <select
                                id="range-end-select"
                                value={rangeEnd ?? ''}
                                onChange={(e) => {
                                  const val = Number(e.target.value);
                                  setRangeEnd(val);
                                  if (rangeStart === null || val < rangeStart) {
                                    setRangeStart(val);
                                  }
                                  setCurrentIteration(1);
                                  setCurrentAyahIteration(1);
                                }}
                                className="w-full text-xs p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                              >
                                {ayahsList.map((a) => (
                                  <option key={a.number} value={a.number}>
                                    {a.surah.name} : {a.numberInSurah}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        </div>

                        {/* 2. Per-Ayah Repeat & Passage Repeat */}
                        <div className="space-y-2.5 pt-2 border-t border-emerald-200/70 dark:border-emerald-900/50">
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-bold text-slate-700 dark:text-slate-200">
                                تكرار كل آية
                              </span>
                              <span className="text-emerald-800 dark:text-emerald-300 font-bold tabular-nums">
                                {currentAyahIteration} / {ayahRepeatCount}
                              </span>
                            </div>
                            <div className="flex items-center gap-1">
                              {[1, 3, 5, 7, 10].map((preset) => (
                                <button
                                  key={preset}
                                  type="button"
                                  onClick={() => {
                                    setAyahRepeatCount(preset);
                                    setCurrentAyahIteration(1);
                                  }}
                                  className={`flex-1 py-1 rounded-lg text-xs font-bold tabular-nums border transition-colors ${
                                    ayahRepeatCount === preset
                                      ? 'bg-emerald-700 text-white border-emerald-700'
                                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-emerald-100/60'
                                  }`}
                                >
                                  ×{preset}
                                </button>
                              ))}
                              <div className="flex items-center gap-1 mr-1">
                                <button
                                  type="button"
                                  onClick={() => setAyahRepeatCount((c) => Math.max(1, c - 1))}
                                  className="p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-emerald-100"
                                  aria-label="تقليل تكرار الآية"
                                >
                                  <Minus size={12} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setAyahRepeatCount((c) => Math.min(20, c + 1))}
                                  className="p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-emerald-100"
                                  aria-label="زيادة تكرار الآية"
                                >
                                  <Plus size={12} />
                                </button>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="text-xs">
                              <span className="font-bold text-slate-700 dark:text-slate-200">تكرار المقطع</span>
                              <span className="text-slate-500 dark:text-slate-400 mr-1.5 tabular-nums">
                                ({currentIteration} / {rangeRepeatCount === 0 ? '∞' : rangeRepeatCount})
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setRangeRepeatCount((c) => (c === 0 ? 3 : Math.max(1, c - 1)))
                                }
                                className="p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-emerald-100"
                                aria-label="تقليل تكرار المقطع"
                              >
                                <Minus size={12} />
                              </button>
                              <span className="text-xs font-bold tabular-nums min-w-[1.5rem] text-center">
                                {rangeRepeatCount === 0 ? '∞' : rangeRepeatCount}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setRangeRepeatCount((c) => (c === 0 ? 1 : Math.min(20, c + 1)))
                                }
                                className="p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-emerald-100"
                                aria-label="زيادة تكرار المقطع"
                              >
                                <Plus size={12} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setRangeRepeatCount((c) => (c === 0 ? 3 : 0))}
                                className={`px-2 py-1 rounded-lg border text-xs font-bold flex items-center gap-1 transition-colors ${
                                  rangeRepeatCount === 0
                                    ? 'bg-emerald-700 text-white border-emerald-700'
                                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                                }`}
                                title="تكرار مفتوح لا نهائي"
                              >
                                <InfinityIcon size={13} />
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* 3. Pause for Echo & Hide-Text Self Test */}
                        <div className="space-y-2.5 pt-2 border-t border-emerald-200/70 dark:border-emerald-900/50">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1">
                              <Timer size={12} /> وقفة للترديد
                            </span>
                            <div className="flex items-center gap-1">
                              {[
                                { val: 0, label: 'بدون' },
                                { val: 2, label: '٢ث' },
                                { val: 4, label: '٤ث' },
                                { val: 6, label: '٦ث' },
                              ].map((opt) => (
                                <button
                                  key={opt.val}
                                  type="button"
                                  onClick={() => setPauseBetweenSeconds(opt.val)}
                                  className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                                    pauseBetweenSeconds === opt.val
                                      ? 'bg-emerald-700 text-white border-emerald-700'
                                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setHideTextForTesting((prev) => !prev);
                                setRevealedAyahs([]);
                              }}
                              className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-colors ${
                                hideTextForTesting
                                  ? 'bg-amber-600 text-white border-amber-600'
                                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              {hideTextForTesting ? <Eye size={14} /> : <EyeOff size={14} />}
                              <span>{hideTextForTesting ? 'إظهار الآيات' : 'إخفاء للتسميع'}</span>
                            </button>

                            {hideTextForTesting && (
                              <button
                                type="button"
                                onClick={() =>
                                  setRevealedAyahs((prev) =>
                                    prev.includes(activeAyah.number)
                                      ? prev.filter((id) => id !== activeAyah.number)
                                      : [...prev, activeAyah.number]
                                  )
                                }
                                className="py-2 px-3 rounded-xl text-xs font-bold border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100"
                              >
                                {revealedAyahs.includes(activeAyah.number) ? 'إخفاء الحالية' : 'كشف الحالية'}
                              </button>
                            )}
                          </div>
                        </div>

                        {/* 4. Start Memorization Cycle CTA */}
                        <button
                          type="button"
                          onClick={startMemorizationCycle}
                          className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-colors"
                        >
                          <Play size={14} />
                          <span>بدء الحفظ من بداية المقطع</span>
                        </button>
                      </div>
                    );
                  })()
                )}

                {/* Font size controls */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex items-center justify-between p-1.5 bg-slate-50 dark:bg-slate-800/70 rounded-lg border border-slate-200 dark:border-slate-700">
                    <span className="text-xs font-medium mr-1 flex items-center gap-1">
                      <TypeIcon size={11} /> المصحف
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setFontSize((s) => Math.max(18, s - 2))}
                        className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded"
                        aria-label="تصغير خط المصحف"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="text-xs font-bold min-w-[1.5rem] text-center tabular-nums">{fontSize}</span>
                      <button
                        type="button"
                        onClick={() => setFontSize((s) => Math.min(64, s + 2))}
                        className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded"
                        aria-label="تكبير خط المصحف"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-1.5 bg-slate-50 dark:bg-slate-800/70 rounded-lg border border-slate-200 dark:border-slate-700">
                    <span className="text-xs font-medium mr-1 flex items-center gap-1">
                      <TypeIcon size={11} /> التفسير
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setTafsirFontSize((s) => Math.max(13, s - 1))}
                        className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded"
                        aria-label="تصغير خط التفسير"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="text-xs font-bold min-w-[1.5rem] text-center tabular-nums">
                        {tafsirFontSize}
                      </span>
                      <button
                        type="button"
                        onClick={() => setTafsirFontSize((s) => Math.min(34, s + 1))}
                        className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded"
                        aria-label="تكبير خط التفسير"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                    <h4 className="text-xs font-bold text-slate-600 dark:text-slate-300">التدبر والتفسير</h4>
                    <select
                      aria-label="اختر التفسير"
                      className="text-xs p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 max-w-[195px]"
                      value={selectedTafsir.identifier}
                      onChange={(e) => {
                        const t = TAFSIR_OPTIONS.find((taf) => taf.identifier === e.target.value);
                        if (t) setSelectedTafsir(t);
                      }}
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

                  <div className="p-4 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 rounded-2xl space-y-3">
                    {tafsirError ? (
                      <div className="flex items-center justify-between text-xs text-red-700 dark:text-red-400">
                        <span>{tafsirError}</span>
                        <button
                          type="button"
                          onClick={() => loadTafsirForAyah(activeAyah, selectedTafsir)}
                          className="px-2.5 py-1 rounded bg-red-700 text-white font-bold"
                        >
                          إعادة المحاولة
                        </button>
                      </div>
                    ) : tafsirLoading && !currentTafsirText ? (
                      <p className="text-sm text-slate-500 dark:text-slate-400">جاري تحميل التفسير...</p>
                    ) : (
                      <>
                        <p
                          className="leading-relaxed font-medium text-slate-800 dark:text-slate-200 whitespace-pre-line"
                          style={{ fontSize: `${tafsirFontSize}px` }}
                        >
                          {currentTafsirText || 'جاري تحميل التفسير...'}
                        </p>
                        {currentTafsirMeta && currentTafsirMeta.page < currentTafsirMeta.totalPages && (
                          <button
                            type="button"
                            disabled={tafsirLoadingMore}
                            onClick={() =>
                              loadTafsirForAyah(
                                activeAyah,
                                selectedTafsir,
                                currentTafsirMeta.page + 1
                              )
                            }
                            className="w-full py-2 px-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-bold transition-colors disabled:opacity-60"
                          >
                            {tafsirLoadingMore
                              ? 'جاري تحميل بقية التفسير...'
                              : `عرض بقية التفسير (${currentTafsirMeta.page} من ${currentTafsirMeta.totalPages})`}
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <div
              onMouseDown={startResizing}
              className="hidden md:block absolute left-0 top-0 bottom-0 w-1.5 cursor-col-resize hover:bg-emerald-500/50 transition-colors z-50"
              title="اسحب لتغيير عرض اللوحة"
            />
          </aside>
        )}

        <main
          className={`flex-grow overflow-y-auto transition-all ${
            !isDesktop && activeAyah && viewMode === ViewMode.Reading
              ? mobilePanelCollapsed
                ? 'pb-24'
                : 'pb-[44dvh]'
              : ''
          }`}
          style={{
            marginRight:
              activeAyah && viewMode === ViewMode.Reading && isDesktop
                ? `${sidebarWidth}px`
                : '0px',
          }}
        >
          <div className="container mx-auto px-3 py-3 md:px-4 md:py-8">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-24 gap-4">
                <div className="w-12 h-12 border-4 border-emerald-700 border-t-transparent rounded-full animate-spin" />
                <p className="font-bold text-slate-600 dark:text-slate-300">جاري تحميل الجزء...</p>
              </div>
            ) : loadError ? (
              <div className="max-w-lg mx-auto p-6 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/40 text-center space-y-4">
                <AlertCircle className="w-10 h-10 text-red-600 dark:text-red-400 mx-auto" />
                <p className="font-bold text-red-800 dark:text-red-200">{loadError}</p>
                <div className="flex justify-center gap-3">
                  {selectedJuz && (
                    <button
                      type="button"
                      onClick={() => handleJuzSelect(selectedJuz)}
                      className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-sm font-bold"
                    >
                      إعادة المحاولة
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setLoadError(null);
                      setViewMode(ViewMode.JuzList);
                    }}
                    className="px-4 py-2 rounded-lg bg-slate-200 dark:bg-slate-800 text-sm font-bold"
                  >
                    العودة للأجزاء
                  </button>
                </div>
              </div>
            ) : viewMode === ViewMode.JuzList ? (
              <div className="space-y-6 max-w-6xl mx-auto">
                {settings.enableBookmarks && settings.autoSaveLastPosition && progress.lastReadJuz && (
                  <button
                    type="button"
                    onClick={() => handleJuzSelect(progress.lastReadJuz!)}
                    className="w-full flex items-center justify-between p-6 bg-emerald-800 dark:bg-emerald-900 text-white rounded-3xl shadow-md hover:bg-emerald-700 transition-colors group"
                  >
                    <div className="flex items-center gap-5">
                      <div className="bg-white/15 p-3.5 rounded-2xl">
                        <RotateCcw className="w-7 h-7" />
                      </div>
                      <div className="text-right">
                        <h2 className="text-xl font-bold mb-1">متابعة القراءة من آخر وصول</h2>
                        <p className="text-emerald-100 text-sm font-medium">
                          {(() => {
                            const lastProg = progress.juzProgress[progress.lastReadJuz!];
                            const parts = [`الجزء ${progress.lastReadJuz}`];
                            if (lastProg?.lastSurahName) parts.push(lastProg.lastSurahName);
                            if (lastProg?.lastNumberInSurah) parts.push(`آية ${lastProg.lastNumberInSurah}`);
                            if (lastProg?.updatedAt) {
                              parts.push(formatArabicRelativeTime(lastProg.updatedAt));
                            }
                            return parts.join(' · ');
                          })()}
                        </p>
                      </div>
                    </div>
                    <PlayCircle className="w-12 h-12 opacity-90 shrink-0" />
                  </button>
                )}

                {/* Navigation Tabs for Active Juzs / Surahs / Archive / Saved Bookmarks */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex flex-wrap p-1 bg-slate-200/80 dark:bg-slate-800 rounded-2xl gap-1">
                    <button
                      type="button"
                      onClick={() => setJuzListTab('active')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                        juzListTab === 'active'
                          ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                      }`}
                    >
                      الأجزاء (
                      {settings.enableArchive
                        ? 30 - progress.archivedJuzs.length
                        : 30}
                      )
                    </button>

                    <button
                      type="button"
                      onClick={() => setJuzListTab('surahs')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
                        juzListTab === 'surahs'
                          ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                      }`}
                    >
                      <BookOpen size={13} />
                      <span>السور (114)</span>
                    </button>

                    {settings.enableBookmarks && (
                      <button
                        type="button"
                        onClick={() => setJuzListTab('bookmarks')}
                        className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
                          juzListTab === 'bookmarks'
                            ? 'bg-white dark:bg-slate-900 text-amber-700 dark:text-amber-300 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                        }`}
                      >
                        <Bookmark size={13} />
                        <span>علامات الوصول ({progress.bookmarks.length})</span>
                      </button>
                    )}

                    {settings.enableArchive && (
                      <button
                        type="button"
                        onClick={() => setJuzListTab('archive')}
                        className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
                          juzListTab === 'archive'
                            ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                        }`}
                      >
                        <Archive size={13} />
                        <span>الأرشيف ({progress.archivedJuzs.length})</span>
                      </button>
                    )}
                  </div>

                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                    المكتمل: {progress.completedJuzs.length} من 30 جزءاً
                  </div>
                </div>

                {juzListTab === 'surahs' ? (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="relative flex-1 max-w-md">
                        <input
                          type="text"
                          value={surahFilterQuery}
                          onChange={(e) => setSurahFilterQuery(e.target.value)}
                          placeholder="ابحث باسم السورة أو رقمها (مثلاً: الكهف أو 18)..."
                          className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl py-2.5 pr-10 pl-9 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                          dir="rtl"
                          aria-label="بحث عن سورة"
                        />
                        <SearchIcon
                          className="absolute right-3.5 top-3 text-slate-400 w-4 h-4 pointer-events-none"
                          aria-hidden="true"
                        />
                        {surahFilterQuery && (
                          <button
                            type="button"
                            onClick={() => setSurahFilterQuery('')}
                            className="absolute left-3 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                            aria-label="مسح بحث السورة"
                          >
                            <X size={16} />
                          </button>
                        )}
                      </div>
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                        {surahFilterQuery.trim()
                          ? `النتائج: ${filteredBrowseSurahs.length} من 114 سورة`
                          : 'جميع سور القرآن الكريم (114 سورة)'}
                      </span>
                    </div>

                    {filteredBrowseSurahs.length === 0 ? (
                      <div className="p-10 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-2">
                        <BookOpen className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-700" />
                        <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                          لم يتم العثور على سورة مطابقة
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          جرّب كتابة اسم السورة دون تشكيل أو رقمها من 1 إلى 114
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {filteredBrowseSurahs.map((surah) => (
                          <button
                            key={surah.number}
                            type="button"
                            onClick={() => jumpToTargetAyah(surah.startJuz, surah.startAyahNumber)}
                            className="p-4 rounded-2xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-emerald-600 dark:hover:border-emerald-500 transition-colors flex flex-col justify-between gap-3 text-right group"
                          >
                            <div className="flex items-center gap-3 w-full">
                              <span className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 font-bold text-sm flex items-center justify-center tabular-nums shrink-0 group-hover:bg-emerald-700 group-hover:text-white transition-colors">
                                {surah.number}
                              </span>
                              <span className="text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
                                {surah.name}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 w-full">
                              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium whitespace-nowrap">
                                {surah.revelationType} · {surah.ayahCount} آية
                              </span>
                              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0">
                                الجزء {surah.startJuz}
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ) : juzListTab === 'bookmarks' && settings.enableBookmarks ? (
                  progress.bookmarks.length === 0 ? (
                    <div className="p-12 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3">
                      <Bookmark className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-700" />
                      <h3 className="font-bold text-slate-800 dark:text-slate-200">
                        لا توجد علامات وصول محفوظة بعد
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                        افتح أي جزء واضغط على زر «خزن الوصول» لحفظ الآية التي وصلت إليها والرجوع إليها في أي يوم.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {progress.bookmarks.map((bm) => (
                        <div
                          key={bm.id}
                          className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3 shadow-xs"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-bold text-emerald-800 dark:text-emerald-400">
                                {bm.surahName} · آية {bm.numberInSurah} · الجزء {bm.juz}
                              </span>
                              <span className="text-slate-500 dark:text-slate-400">
                                {formatArabicRelativeTime(bm.savedAt)}
                              </span>
                            </div>
                            <p className="quran-text text-lg leading-relaxed text-slate-900 dark:text-slate-100">
                              {bm.ayahSnippet}
                            </p>
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                            <button
                              type="button"
                              onClick={() => jumpToTargetAyah(bm.juz, bm.ayahNumber)}
                              className="px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors"
                            >
                              الرجوع إلى هذه الآية
                            </button>
                            <button
                              type="button"
                              onClick={() => removeBookmarkById(bm.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                              aria-label="حذف علامة الوصول"
                              title="حذف"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                ) : juzListTab === 'archive' && settings.enableArchive ? (
                  progress.archivedJuzs.length === 0 ? (
                    <div className="p-12 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3">
                      <Archive className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-700" />
                      <h3 className="font-bold text-slate-800 dark:text-slate-200">
                        الأرشيف فارغ حالياً
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                        يمكنك أرشفة أي جزء من بطاقته في القائمة الرئيسية أو تفعيل الأرشفة التلقائية عند الإكمال من الإعدادات.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                      {progress.archivedJuzs.map((entry) => {
                        const num = entry.juz;
                        const isCompleted = progress.completedJuzs.includes(num);
                        const juzProg = progress.juzProgress[num];
                        const pct = isCompleted
                          ? 100
                          : juzProg && juzProg.total > 0
                          ? Math.round(((juzProg.lastIndex + 1) / juzProg.total) * 100)
                          : 0;
                        const palette = COMPLETION_PALETTES[settings.completionColor];
                        const applyColor = isCompleted && settings.enableCompletionColor;

                        return (
                          <div
                            key={num}
                            className={`p-4 rounded-2xl border flex flex-col gap-3 transition-colors ${
                              applyColor
                                ? palette.card
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex flex-col gap-1 text-right">
                                <span className="text-lg font-bold text-slate-900 dark:text-slate-100">
                                  الجزء {num}
                                </span>
                                <span className="text-xs text-slate-500 dark:text-slate-400">
                                  أُرشف {formatArabicRelativeTime(entry.archivedAt)}
                                </span>
                                {isCompleted && (
                                  <span
                                    className={`text-xs font-bold ${
                                      applyColor
                                        ? palette.badge
                                        : 'text-slate-600 dark:text-slate-400'
                                    }`}
                                  >
                                    مكتمل
                                  </span>
                                )}
                              </div>
                              <RubElHizbIcon
                                number={num}
                                isCompleted={isCompleted}
                                progress={pct}
                                showRing={settings.showProgressBars}
                                useCompletionColor={settings.enableCompletionColor}
                                completionColor={settings.completionColor}
                              />
                            </div>
                            <div className="flex items-center gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-700/60">
                              <button
                                type="button"
                                onClick={() => handleJuzSelect(num)}
                                className="flex-1 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
                              >
                                قراءة
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleArchiveJuz(num)}
                                className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center gap-1 hover:bg-slate-100"
                              >
                                <ArchiveRestore size={13} /> استعادة
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
                    {JUZ_NUMBERS.filter(
                      (num) =>
                        !settings.enableArchive ||
                        !progress.archivedJuzs.some((a) => a.juz === num)
                    ).map((num) => {
                      const isCompleted = progress.completedJuzs.includes(num);
                      const juzProg = progress.juzProgress[num];
                      const pct = isCompleted
                        ? 100
                        : juzProg && juzProg.total > 0
                        ? Math.round(((juzProg.lastIndex + 1) / juzProg.total) * 100)
                        : 0;
                      const palette = COMPLETION_PALETTES[settings.completionColor];
                      const applyColor = isCompleted && settings.enableCompletionColor;

                      return (
                        <div
                          key={num}
                          className={`juz-card group p-4 rounded-2xl transition-colors border flex flex-col gap-3 ${
                            applyColor
                              ? palette.card
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-emerald-600 dark:hover:border-emerald-500'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => handleJuzSelect(num)}
                            className="flex flex-row items-center justify-between text-right w-full"
                          >
                            <div className="flex flex-col text-right gap-1">
                              <span className="text-lg font-bold text-slate-900 dark:text-slate-100">
                                الجزء {num}
                              </span>
                              <span
                                className={`text-xs font-bold tabular-nums ${
                                  isCompleted
                                    ? applyColor
                                      ? palette.badge
                                      : 'text-slate-600 dark:text-slate-400'
                                    : pct > 0
                                    ? 'text-amber-700 dark:text-amber-400'
                                    : 'text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                {isCompleted
                                  ? 'مكتمل'
                                  : settings.showProgressBars && pct > 0
                                  ? `تقدم ${pct}%`
                                  : 'لم يبدأ'}
                              </span>
                            </div>
                            <RubElHizbIcon
                              number={num}
                              isCompleted={isCompleted}
                              progress={pct}
                              showRing={settings.showProgressBars}
                              useCompletionColor={settings.enableCompletionColor}
                              completionColor={settings.completionColor}
                            />
                          </button>

                          <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 dark:border-slate-800/80 text-xs">
                            <button
                              type="button"
                              onClick={() => toggleJuzCompleted(num)}
                              className={`flex items-center gap-1 font-bold transition-colors ${
                                isCompleted
                                  ? applyColor
                                    ? palette.badge
                                    : 'text-slate-700 dark:text-slate-300'
                                  : 'text-slate-500 dark:text-slate-400 hover:text-emerald-700'
                              }`}
                              title={isCompleted ? 'إلغاء الإكمال' : 'تحديد كمكتمل'}
                            >
                              <CheckCircle2 size={14} />
                              <span>{isCompleted ? 'مكتمل' : 'إكمال'}</span>
                            </button>

                            {settings.enableArchive && (
                              <button
                                type="button"
                                onClick={() => toggleArchiveJuz(num)}
                                className="flex items-center gap-1 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 font-medium transition-colors"
                                title="نقل إلى الأرشيف"
                              >
                                <Archive size={13} />
                                <span>أرشفة</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <div className="max-w-4xl mx-auto pb-16 md:pb-28 space-y-4 md:space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2.5 p-2.5 sm:p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setViewMode(ViewMode.JuzList)}
                      className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <LayoutGrid size={15} /> الأجزاء
                    </button>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={!selectedJuz || selectedJuz <= 1}
                        onClick={() => selectedJuz && handleJuzSelect(selectedJuz - 1)}
                        className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800"
                        title="الجزء السابق"
                        aria-label="الجزء السابق"
                      >
                        <ChevronRight size={16} />
                      </button>
                      <span className="px-2 sm:px-3 text-xs sm:text-sm font-bold whitespace-nowrap">
                        الجزء {selectedJuz}
                      </span>
                      <button
                        type="button"
                        disabled={!selectedJuz || selectedJuz >= 30}
                        onClick={() => selectedJuz && handleJuzSelect(selectedJuz + 1)}
                        className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800"
                        title="الجزء التالي"
                        aria-label="الجزء التالي"
                      >
                        <ChevronLeft size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div
                      className="flex items-center gap-1 px-1.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      title="حجم خط المصحف"
                    >
                      <button
                        type="button"
                        onClick={() => setFontSize((s) => Math.max(18, s - 2))}
                        className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
                        aria-label="تصغير خط المصحف"
                        title="تصغير الخط"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="text-xs font-bold min-w-[1.6rem] text-center tabular-nums flex items-center justify-center gap-0.5 text-slate-800 dark:text-slate-100">
                        <TypeIcon size={12} className="text-emerald-700 dark:text-emerald-400" />
                        {fontSize}
                      </span>
                      <button
                        type="button"
                        onClick={() => setFontSize((s) => Math.min(64, s + 2))}
                        className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
                        aria-label="تكبير خط المصحف"
                        title="تكبير الخط"
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <div
                      className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      title="نوع خط المصحف"
                    >
                      <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        الخط:
                      </span>
                      <QuranFontPicker value={quranFontId} onChange={setQuranFontId} compact />
                    </div>

                    <div
                      className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      title="لون خلفية صفحة القرآن"
                    >
                      <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        الخلفية:
                      </span>
                      <QuranPageThemePicker
                        value={quranPageTheme}
                        onChange={setQuranPageTheme}
                        compact
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handlePlayPauseToggle}
                      className="px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
                    >
                      {isPlaying || echoRemaining !== null ? <Pause size={15} /> : <Play size={15} />}
                      <span>{isPlaying || echoRemaining !== null ? 'إيقاف مؤقت' : 'تشغيل التلاوة'}</span>
                    </button>

                    {settings.enableBookmarks && activeAyah && (
                      <button
                        type="button"
                        onClick={() => toggleBookmarkForAyah(activeAyah)}
                        className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 border transition-colors whitespace-nowrap ${
                          progress.bookmarks.some(
                            (b) => b.id === `${activeAyah.juz}:${activeAyah.number}`
                          )
                            ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700'
                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                        }`}
                        title="خزن الوصول لهذه الآية"
                      >
                        {progress.bookmarks.some(
                          (b) => b.id === `${activeAyah.juz}:${activeAyah.number}`
                        ) ? (
                          <BookmarkCheck size={15} />
                        ) : (
                          <Bookmark size={15} />
                        )}
                        <span>
                          {progress.bookmarks.some(
                            (b) => b.id === `${activeAyah.juz}:${activeAyah.number}`
                          )
                            ? 'تم الخزن'
                            : 'خزن الوصول'}
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setHideTextForTesting((prev) => !prev);
                        setRevealedAyahs([]);
                      }}
                      className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 border transition-colors whitespace-nowrap ${
                        hideTextForTesting
                          ? 'bg-amber-600 text-white border-amber-600'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      {hideTextForTesting ? <Eye size={15} /> : <EyeOff size={15} />}
                      <span>{hideTextForTesting ? 'إظهار النص' : 'اختبار الحفظ'}</span>
                    </button>

                    {!activeAyah && juzData?.ayahs.length ? (
                      <button
                        type="button"
                        onClick={() => setActiveAyah(juzData.ayahs[0])}
                        className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold whitespace-nowrap"
                      >
                        فتح لوحة الحفظ والتفسير
                      </button>
                    ) : null}

                    {selectedJuz !== null && (
                      <button
                        type="button"
                        onClick={() => toggleJuzCompleted(selectedJuz)}
                        className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 border transition-colors whitespace-nowrap ${
                          isCurrentJuzCompleted
                            ? settings.enableCompletionColor
                              ? `${COMPLETION_PALETTES[settings.completionColor].card} ${COMPLETION_PALETTES[settings.completionColor].badge}`
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700'
                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                        }`}
                      >
                        <CheckCircle2 size={15} />
                        <span>{isCurrentJuzCompleted ? 'مكتمل' : 'تحديد كمكتمل'}</span>
                      </button>
                    )}

                    {selectedJuz !== null && settings.enableArchive && (
                      <button
                        type="button"
                        onClick={() => toggleArchiveJuz(selectedJuz)}
                        className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 border transition-colors whitespace-nowrap ${
                          progress.archivedJuzs.some((a) => a.juz === selectedJuz)
                            ? 'bg-slate-800 dark:bg-slate-700 text-white border-slate-800'
                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                        }`}
                      >
                        {progress.archivedJuzs.some((a) => a.juz === selectedJuz) ? (
                          <>
                            <ArchiveRestore size={15} />
                            <span>في الأرشيف</span>
                          </>
                        ) : (
                          <>
                            <Archive size={15} />
                            <span>أرشفة</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>

                <div
                  className={`quran-reading-page px-3.5 py-4 sm:p-6 md:p-12 rounded-3xl shadow-sm border quran-text overflow-x-hidden break-words transition-colors duration-200 ${activeQuranPageTheme.containerClass}`}
                  style={
                    {
                      fontSize: `${fontSize}px`,
                      fontFamily: activeQuranFont.fontFamily,
                      lineHeight: activeQuranFont.lineHeight,
                      wordSpacing: activeQuranFont.wordSpacing,
                      textAlign: 'justify',
                      textJustify: 'inter-word',
                      textAlignLast: 'center',
                      backgroundColor: activeQuranPageTheme.bgHex ?? '#FFFFFF',
                      color: activeQuranPageTheme.textHex ?? '#0F172A',
                      borderColor: activeQuranPageTheme.borderHex ?? '#E2E8F0',
                      '--accent': activeQuranPageTheme.accentHex ?? '#047857',
                    } as React.CSSProperties
                  }
                >
                  {(() => {
                    const surahGroups: { surah: Ayah['surah']; ayahs: Ayah[] }[] = [];
                    (juzData?.ayahs || []).forEach((ayah) => {
                      const last = surahGroups[surahGroups.length - 1];
                      if (!last || last.surah.number !== ayah.surah.number) {
                        surahGroups.push({ surah: ayah.surah, ayahs: [ayah] });
                      } else {
                        last.ayahs.push(ayah);
                      }
                    });
                    const minRange =
                      rangeStart !== null && rangeEnd !== null ? Math.min(rangeStart, rangeEnd) : null;
                    const maxRange =
                      rangeStart !== null && rangeEnd !== null ? Math.max(rangeStart, rangeEnd) : null;

                    return surahGroups.map((group) => (
                      <section key={group.surah.number} className="mb-4 last:mb-0">
                        <div
                          className={`block my-5 first:mt-0 py-2.5 px-4 rounded-xl border text-center transition-colors duration-200 ${activeQuranPageTheme.surahHeaderClass}`}
                          style={{
                            textAlign: 'center',
                            textAlignLast: 'center',
                            backgroundColor: activeQuranPageTheme.surahHeaderBgHex ?? '#ECFDF5',
                            borderColor: activeQuranPageTheme.surahHeaderBorderHex ?? '#A7F3D0',
                            color: activeQuranPageTheme.surahHeaderTextHex ?? '#065F46',
                          }}
                        >
                          <span className="text-lg md:text-xl font-bold font-sans">
                            {group.surah.name}
                          </span>
                        </div>
                        <p
                          className="m-0"
                          style={{
                            textAlign: 'justify',
                            textJustify: 'inter-word',
                            textAlignLast: 'center',
                          }}
                        >
                          {group.ayahs.map((ayah) => {
                            const isInHifzRange =
                              activePattern === 'memorization' &&
                              minRange !== null &&
                              maxRange !== null &&
                              ayah.number >= minRange &&
                              ayah.number <= maxRange;
                            const isBlurred = hideTextForTesting && !revealedAyahs.includes(ayah.number);
                            const isBookmarked =
                              settings.enableBookmarks &&
                              progress.bookmarks.some((b) => b.id === `${ayah.juz}:${ayah.number}`);

                            return (
                              <React.Fragment key={ayah.number}>
                                <span
                                  ref={(el) => {
                                    ayahRefs.current[ayah.number] = el;
                                  }}
                                  onClick={() => playAyah(ayah)}
                                  className={`ayah-inline cursor-pointer transition-colors px-0.5 py-0.5 rounded-md inline duration-200 ${
                                    activeAyah?.number === ayah.number
                                      ? activeQuranPageTheme.activeAyahClass
                                      : isInHifzRange
                                      ? activeQuranPageTheme.hifzRangeClass
                                      : activeQuranPageTheme.ayahHoverClass
                                  } ${
                                    focusedAyahNumber === ayah.number
                                      ? activeQuranPageTheme.id === 'night'
                                        ? 'ring-2 ring-amber-400 bg-amber-900/50 text-amber-50'
                                        : 'ring-2 ring-amber-400 bg-amber-100/80 text-slate-900'
                                      : ''
                                  }`}
                                >
                                  <span
                                    className={
                                      isBlurred
                                        ? 'blur-[6px] select-none hover:blur-none transition-all duration-200'
                                        : ''
                                    }
                                  >
                                    <HighlightedText text={ayah.text} term={highlightTerm} />
                                  </span>
                                  <span
                                    className="ayah-number"
                                    style={{
                                      width: `${Math.max(fontSize * 0.94, 26)}px`,
                                      height: `${Math.max(fontSize * 0.94, 26)}px`,
                                      fontSize: `${Math.max(fontSize * 0.36, 11.5)}px`,
                                    }}
                                  >
                                    {ayah.numberInSurah}
                                  </span>
                                  {isBookmarked && (
                                    <BookmarkCheck
                                      size={15}
                                      className={`inline-block align-middle ml-0.5 ${
                                        activeQuranPageTheme.id === 'night'
                                          ? 'text-amber-400'
                                          : 'text-amber-600'
                                      }`}
                                      aria-label="علامة وصول محفوظة"
                                    />
                                  )}
                                </span>{' '}
                              </React.Fragment>
                            );
                          })}
                        </p>
                      </section>
                    ));
                  })()}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {showAssistant && (
        <div
          className="fixed inset-0 z-[120] bg-slate-950/40 backdrop-blur-xs flex justify-end"
          onClick={() => setShowAssistant(false)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-slate-900 h-full shadow-2xl border-r border-slate-200 dark:border-slate-800 flex flex-col text-right"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                <h2 className="font-bold text-base">المساعد التدبري</h2>
              </div>
              <div className="flex items-center gap-1">
                {assistantMessages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setAssistantMessages([]);
                      setAssistantError(null);
                    }}
                    className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
                    title="مسح المحادثة"
                    aria-label="مسح المحادثة"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowAssistant(false)}
                  className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                  aria-label="إغلاق المساعد التدبري"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {activeAyah && (
              <div className="px-4 py-3 bg-emerald-50/70 dark:bg-emerald-950/30 border-b border-emerald-200/70 dark:border-emerald-900/50 text-xs">
                <p className="font-bold text-emerald-800 dark:text-emerald-300 mb-1">
                  السياق الحالي: {activeAyah.surah.name} · آية {activeAyah.numberInSurah}
                </p>
                <p className="quran-text text-sm line-clamp-2 text-slate-800 dark:text-slate-200">
                  {activeAyah.text}
                </p>
              </div>
            )}

            <div className="flex-grow overflow-y-auto p-4 space-y-3 custom-scrollbar">
              {assistantMessages.length === 0 && (
                <div className="space-y-3 pt-4">
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    اسأل عن معنى آية، لطائف التدبر، أو معاني المفردات القرآنية:
                  </p>
                  <div className="flex flex-col gap-2">
                    {[
                      'ما المعنى الإجمالي لهذه الآية؟',
                      'ما الدروس واللطائف التدبرية المستفادة؟',
                      'اشرح معاني المفردات الصعبة في هذه الآية',
                    ].map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => sendTadabburQuestion(prompt)}
                        className="text-right p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-emerald-500 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/30 text-xs font-medium transition-colors"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {assistantMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`p-3.5 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-emerald-700 text-white mr-8'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 ml-8'
                  }`}
                >
                  {msg.text}
                </div>
              ))}

              {assistantLoading && (
                <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs flex items-center gap-2 ml-8">
                  <Loader2 size={14} className="animate-spin" /> جاري التفكر والإعداد...
                </div>
              )}

              {assistantError && (
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-300 text-xs">
                  {assistantError}
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendTadabburQuestion(assistantInput);
              }}
              className="p-3 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2"
            >
              {SpeechRecognitionCtor && (
                <button
                  type="button"
                  onClick={toggleVoiceDictation}
                  className={`p-2.5 rounded-xl border transition-colors ${
                    isDictating
                      ? 'bg-red-600 text-white border-red-600'
                      : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                  title={isDictating ? 'إيقاف الإملاء الصوتي' : 'تحدث بالسؤال'}
                  aria-label="الإملاء الصوتي"
                >
                  {isDictating ? <MicOff size={16} /> : <Mic size={16} />}
                </button>
              )}
              <input
                type="text"
                value={assistantInput}
                onChange={(e) => setAssistantInput(e.target.value)}
                placeholder="اكتب سؤالك للتدبر..."
                className="flex-grow px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="submit"
                disabled={assistantLoading || !assistantInput.trim()}
                className="p-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white transition-colors"
                aria-label="إرسال السؤال"
              >
                <Send size={16} />
              </button>
            </form>
          </div>
        </div>
      )}

      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settings}
        onUpdateSettings={(partial) => setSettings((prev) => ({ ...prev, ...partial }))}
        onResetSettings={() => setSettings(DEFAULT_SETTINGS)}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        fontSize={fontSize}
        onChangeFontSize={setFontSize}
        tafsirFontSize={tafsirFontSize}
        onChangeTafsirFontSize={setTafsirFontSize}
        quranPageTheme={quranPageTheme}
        onChangeQuranPageTheme={setQuranPageTheme}
        quranFontId={quranFontId}
        onChangeQuranFontId={setQuranFontId}
        selectedReciter={selectedReciter}
        onChangeReciter={handleReciterChange}
        selectedTafsir={selectedTafsir}
        onChangeTafsir={(id) => {
          const t = TAFSIR_OPTIONS.find((taf) => taf.identifier === id);
          if (t) setSelectedTafsir(t);
        }}
        playbackSpeed={playbackSpeed}
        onChangePlaybackSpeed={setPlaybackSpeed}
        bookmarksCount={progress.bookmarks.length}
        archivedCount={progress.archivedJuzs.length}
        completedCount={progress.completedJuzs.length}
        onClearBookmarks={() => {
          if (authUser) {
            clearAllCloudBookmarks(authUser.uid, progress.bookmarks).catch((err) =>
              console.error('Cloud clear bookmarks error:', err)
            );
          }
          setProgress((prev) => ({ ...prev, bookmarks: [] }));
        }}
        onClearArchive={() => {
          if (authUser) {
            progress.archivedJuzs.forEach((entry) => {
              const isCompleted = progress.completedJuzs.includes(entry.juz);
              const prog = progress.juzProgress[entry.juz];
              upsertCloudJuzState(
                authUser.uid,
                entry.juz,
                {
                  completed: isCompleted,
                  completedAt: isCompleted ? Date.now() : 0,
                  archived: false,
                  archivedAt: 0,
                  lastIndex: prog?.lastIndex ?? 0,
                  total: prog?.total ?? 0,
                  lastAyahNumber: prog?.lastAyahNumber ?? 0,
                  lastSurahName: prog?.lastSurahName ?? '',
                  lastNumberInSurah: prog?.lastNumberInSurah ?? 0,
                },
                'status'
              ).catch((err) => console.error('Cloud clear archive error:', err));
            });
          }
          setProgress((prev) => ({ ...prev, archivedJuzs: [] }));
        }}
        onResetAllProgress={() => {
          const empty = createEmptyProgress();
          if (authUser) {
            resetAllCloudUserProgress(authUser.uid, {
              progress: empty,
              settings,
              darkMode,
              fontSize,
              tafsirFontSize,
              reciterId: selectedReciter.identifier,
              tafsirId: selectedTafsir.identifier,
              playbackSpeed,
              searchHistory,
            }).catch((err) => console.error('Cloud reset progress error:', err));
          }
          setProgress(empty);
        }}
      />

      <AccountModal
        isOpen={showAccountModal}
        onClose={() => setShowAccountModal(false)}
        authUser={authUser}
        profileDisplayName={cloudDisplayName}
        authBusy={authBusy}
        authError={authError}
        onSignInWithGoogle={() => handleSignInWithGoogle()}
        onSignOut={handleSignOut}
        onOpenAuthPage={() => setShowAuthPage(true)}
        localProfiles={localProfiles}
        activeLocalProfileId={activeLocalProfileId}
        onSelectLocalProfile={handleSelectLocalProfile}
        onCreateLocalProfile={handleCreateLocalProfile}
        onDeleteLocalProfile={handleDeleteLocalProfile}
      />

      <PrayerTimesModal
        isOpen={showPrayerTimes}
        onClose={() => setShowPrayerTimes(false)}
        prayerPrefs={prayerPrefs}
        onChangePrayerPrefs={setPrayerPrefs}
        isTakbirPlaying={takbirPlaying}
        onTestPrayerAlert={async (samplePrayer) => {
          setActivePrayerAlert(samplePrayer);
          if (isPlayingRef.current) {
            await safePauseRef.current();
            setIsPlaying(false);
          }
          const playRes = await playTakbir(prayerPrefs.takbirVolume);
          setTakbirAutoplayBlocked(playRes.blocked);
          return showBrowserPrayerNotification({
            prayerLabel: samplePrayer.label,
            time12: samplePrayer.time12,
            locationName: prayerPrefs.location.name,
            waqfLabel: prayerPrefs.waqf === 'shia' ? 'الوقف الشيعي' : 'الوقف السني',
            silent: playRes.played,
          });
        }}
      />

      <PrayerNotificationBanner
        prayer={activePrayerAlert}
        locationName={prayerPrefs.location.name}
        waqf={prayerPrefs.waqf}
        volume={prayerPrefs.takbirVolume}
        isPlaying={takbirPlaying}
        autoplayBlocked={takbirAutoplayBlocked}
        onChangeVolume={(nextVol) => {
          const safe = Math.max(0, Math.min(1, nextVol));
          setTakbirVolume(safe);
          setPrayerPrefs((prev) => ({ ...prev, takbirVolume: safe }));
        }}
        onPlayTakbir={async () => {
          if (isPlaying) {
            await safePause();
            setIsPlaying(false);
          }
          const res = await playTakbir(prayerPrefs.takbirVolume);
          setTakbirAutoplayBlocked(res.blocked);
        }}
        onStopTakbir={() => stopTakbir()}
        onDismiss={() => {
          stopTakbir();
          setActivePrayerAlert(null);
          setTakbirAutoplayBlocked(false);
        }}
      />
    </div>
  );
};

export default App;
