import { updateProfile, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { RECITERS, TAFSIR_OPTIONS } from '../constants';
import {
  AppSettings,
  ArchivedJuzEntry,
  BookmarkEntry,
  CompletionColor,
  JuzProgress,
  SignupOnboardingOptions,
  UserProgress,
} from '../types';

export interface LocalProfile {
  id: string;
  name: string;
  createdAt: number;
}

export interface ScopedUserBundle {
  progress: UserProgress;
  settings: AppSettings;
  darkMode: boolean;
  fontSize: number;
  tafsirFontSize: number;
  reciterId: string;
  tafsirId: string;
  playbackSpeed: number;
  searchHistory: string[];
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  enableBookmarks: true,
  autoSaveLastPosition: true,
  enableArchive: true,
  autoArchiveOnComplete: false,
  enableCompletionColor: true,
  completionColor: 'emerald',
  autoScrollToAyah: true,
  showProgressBars: true,
};

export const createEmptyProgress = (): UserProgress => ({
  completedJuzs: [],
  lastReadJuz: null,
  juzProgress: {},
  bookmarks: [],
  archivedJuzs: [],
});

export const createDefaultBundle = (): ScopedUserBundle => ({
  progress: createEmptyProgress(),
  settings: { ...DEFAULT_APP_SETTINGS },
  darkMode: false,
  fontSize: 34,
  tafsirFontSize: 17,
  reciterId: RECITERS[0].identifier,
  tafsirId: TAFSIR_OPTIONS[0].identifier,
  playbackSpeed: 1,
  searchHistory: [],
});

const LOCAL_PROFILES_KEY = 'quran_local_profiles_v1';
const SCOPED_BUNDLE_PREFIX = 'quran_user_bundle_v1__';

export const loadLocalProfilesRegistry = (): {
  activeProfileId: string;
  profiles: LocalProfile[];
} => {
  const defaultProfile: LocalProfile = {
    id: 'guest_default',
    name: 'القارئ الافتراضي',
    createdAt: Date.now(),
  };
  try {
    const raw = localStorage.getItem(LOCAL_PROFILES_KEY);
    if (!raw) {
      const initial = { activeProfileId: defaultProfile.id, profiles: [defaultProfile] };
      localStorage.setItem(LOCAL_PROFILES_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    const profiles: LocalProfile[] =
      Array.isArray(parsed.profiles) && parsed.profiles.length > 0
        ? parsed.profiles
        : [defaultProfile];
    const activeProfileId = profiles.some((p) => p.id === parsed.activeProfileId)
      ? parsed.activeProfileId
      : profiles[0].id;
    return { activeProfileId, profiles };
  } catch {
    return { activeProfileId: defaultProfile.id, profiles: [defaultProfile] };
  }
};

export const saveLocalProfilesRegistry = (
  activeProfileId: string,
  profiles: LocalProfile[]
): void => {
  localStorage.setItem(
    LOCAL_PROFILES_KEY,
    JSON.stringify({ activeProfileId, profiles })
  );
};

const getScopedKey = (scopeKey: string) => `${SCOPED_BUNDLE_PREFIX}${scopeKey}`;

export const loadLocalScopedBundle = (scopeKey: string): ScopedUserBundle => {
  const defaults = createDefaultBundle();
  try {
    const raw = localStorage.getItem(getScopedKey(scopeKey));
    if (!raw) {
      // Only migrate legacy un-scoped keys once for the initial guest_default profile
      if (scopeKey === 'local_guest_default') {
        const legacyProgress = localStorage.getItem('quran_juz_progress');
        const legacySettings = localStorage.getItem('quran_app_settings');
        const legacyTheme = localStorage.getItem('quran_dark_mode');
        const legacyFont = localStorage.getItem('quran_main_font_size');
        const legacyTafsirFont = localStorage.getItem('quran_tafsir_font_size');
        const legacyHistory = localStorage.getItem('quran_search_history');
        const legacyReciter = localStorage.getItem('quran_selected_reciter');
        const legacyTafsir = localStorage.getItem('quran_selected_tafsir');

        if (
          legacyProgress ||
          legacySettings ||
          legacyTheme ||
          legacyFont ||
          legacyTafsirFont ||
          legacyHistory ||
          legacyReciter ||
          legacyTafsir
        ) {
          const parsedProg = legacyProgress ? JSON.parse(legacyProgress) : {};
          const migrated: ScopedUserBundle = {
            progress: {
              completedJuzs: Array.isArray(parsedProg.completedJuzs) ? parsedProg.completedJuzs : [],
              lastReadJuz: parsedProg.lastReadJuz ?? null,
              juzProgress: parsedProg.juzProgress ?? {},
              bookmarks: Array.isArray(parsedProg.bookmarks) ? parsedProg.bookmarks : [],
              archivedJuzs: Array.isArray(parsedProg.archivedJuzs) ? parsedProg.archivedJuzs : [],
            },
            settings: legacySettings
              ? { ...DEFAULT_APP_SETTINGS, ...JSON.parse(legacySettings) }
              : defaults.settings,
            darkMode: legacyTheme ? Boolean(JSON.parse(legacyTheme)) : defaults.darkMode,
            fontSize: legacyFont ? parseInt(legacyFont, 10) || defaults.fontSize : defaults.fontSize,
            tafsirFontSize: legacyTafsirFont
              ? parseInt(legacyTafsirFont, 10) || defaults.tafsirFontSize
              : defaults.tafsirFontSize,
            reciterId: legacyReciter || defaults.reciterId,
            tafsirId: legacyTafsir || defaults.tafsirId,
            playbackSpeed: defaults.playbackSpeed,
            searchHistory: legacyHistory ? JSON.parse(legacyHistory) : [],
          };
          saveLocalScopedBundle(scopeKey, migrated);
          return migrated;
        }
      }
      return defaults;
    }

    const parsed = JSON.parse(raw);
    return {
      progress: {
        ...defaults.progress,
        ...(parsed.progress || {}),
        completedJuzs: Array.isArray(parsed.progress?.completedJuzs)
          ? parsed.progress.completedJuzs
          : [],
        juzProgress: parsed.progress?.juzProgress || {},
        bookmarks: Array.isArray(parsed.progress?.bookmarks) ? parsed.progress.bookmarks : [],
        archivedJuzs: Array.isArray(parsed.progress?.archivedJuzs)
          ? parsed.progress.archivedJuzs
          : [],
      },
      settings: {
        ...DEFAULT_APP_SETTINGS,
        ...(parsed.settings || {}),
      },
      darkMode: typeof parsed.darkMode === 'boolean' ? parsed.darkMode : defaults.darkMode,
      fontSize: typeof parsed.fontSize === 'number' ? parsed.fontSize : defaults.fontSize,
      tafsirFontSize:
        typeof parsed.tafsirFontSize === 'number'
          ? parsed.tafsirFontSize
          : defaults.tafsirFontSize,
      reciterId: typeof parsed.reciterId === 'string' ? parsed.reciterId : defaults.reciterId,
      tafsirId: typeof parsed.tafsirId === 'string' ? parsed.tafsirId : defaults.tafsirId,
      playbackSpeed:
        typeof parsed.playbackSpeed === 'number' ? parsed.playbackSpeed : defaults.playbackSpeed,
      searchHistory: Array.isArray(parsed.searchHistory)
        ? parsed.searchHistory.slice(0, 6)
        : [],
    };
  } catch {
    return defaults;
  }
};

export const saveLocalScopedBundle = (scopeKey: string, bundle: ScopedUserBundle): void => {
  localStorage.setItem(getScopedKey(scopeKey), JSON.stringify(bundle));
};

export const deleteLocalScopedBundle = (scopeKey: string): void => {
  localStorage.removeItem(getScopedKey(scopeKey));
};

// Track existing Firestore doc presence per authenticated UID so updates never overwrite immutable createdAt
interface CloudDocTracker {
  uid: string;
  hasPrefs: boolean;
  knownJuzDocs: Set<number>;
  knownBookmarkDocs: Set<string>;
}

let activeTracker: CloudDocTracker | null = null;

const getTracker = (uid: string): CloudDocTracker => {
  if (!activeTracker || activeTracker.uid !== uid) {
    activeTracker = {
      uid,
      hasPrefs: false,
      knownJuzDocs: new Set<number>(),
      knownBookmarkDocs: new Set<string>(),
    };
  }
  return activeTracker;
};

export const clearCloudTracker = (): void => {
  activeTracker = null;
};

const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));

const sanitizePrefsPayload = (uid: string, bundle: ScopedUserBundle) => ({
  ownerId: uid,
  lastReadJuz: clamp(bundle.progress.lastReadJuz ?? 0, 0, 30),
  enableBookmarks: Boolean(bundle.settings.enableBookmarks),
  autoSaveLastPosition: Boolean(bundle.settings.autoSaveLastPosition),
  enableArchive: Boolean(bundle.settings.enableArchive),
  autoArchiveOnComplete: Boolean(bundle.settings.autoArchiveOnComplete),
  enableCompletionColor: Boolean(bundle.settings.enableCompletionColor),
  completionColor: ['emerald', 'amber', 'teal', 'indigo'].includes(bundle.settings.completionColor)
    ? bundle.settings.completionColor
    : 'emerald',
  autoScrollToAyah: Boolean(bundle.settings.autoScrollToAyah),
  showProgressBars: Boolean(bundle.settings.showProgressBars),
  darkMode: Boolean(bundle.darkMode),
  fontSize: clamp(bundle.fontSize, 18, 64),
  tafsirFontSize: clamp(bundle.tafsirFontSize, 13, 34),
  reciterId: String(bundle.reciterId || RECITERS[0].identifier).slice(0, 64),
  tafsirId: String(bundle.tafsirId || TAFSIR_OPTIONS[0].identifier).slice(0, 64),
  playbackSpeed: clamp(bundle.playbackSpeed, 0.5, 2.5),
  searchHistory: (bundle.searchHistory || [])
    .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
    .slice(0, 6)
    .map((s) => s.slice(0, 100)),
});

export const ensureCloudUserProfile = async (
  user: User,
  preferredDisplayName?: string
): Promise<string> => {
  const path = `users/${user.uid}/private/profile`;
  const ref = doc(db, 'users', user.uid, 'private', 'profile');
  const trimmedPreferred = preferredDisplayName?.trim().slice(0, 120);
  const googleDisplayName = (user.displayName || 'مستخدم').slice(0, 120);
  const email = (user.email || '').slice(0, 200);
  const photoUrl = user.photoURL ? user.photoURL.slice(0, 500) : undefined;

  let snap;
  try {
    snap = await getDoc(ref);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }

  if (!snap.exists()) {
    const resolvedName = trimmedPreferred || googleDisplayName;
    const payload: Record<string, unknown> = {
      ownerId: user.uid,
      displayName: resolvedName,
      email,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (photoUrl) payload.photoUrl = photoUrl;
    try {
      await setDoc(ref, payload);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
    if (trimmedPreferred && trimmedPreferred !== user.displayName) {
      updateProfile(user, { displayName: trimmedPreferred }).catch(() => {});
    }
    return resolvedName;
  }

  const existing = snap.data();
  const resolvedName =
    trimmedPreferred ||
    (typeof existing.displayName === 'string' && existing.displayName.trim()
      ? existing.displayName.trim().slice(0, 120)
      : googleDisplayName);

  const needsUpdate =
    existing.displayName !== resolvedName ||
    existing.email !== email ||
    (photoUrl && existing.photoUrl !== photoUrl);

  if (needsUpdate) {
    const updatePayload: Record<string, unknown> = {
      displayName: resolvedName,
      email,
      updatedAt: serverTimestamp(),
    };
    if (photoUrl) updatePayload.photoUrl = photoUrl;
    try {
      await updateDoc(ref, updatePayload);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  }
  if (trimmedPreferred && trimmedPreferred !== user.displayName) {
    updateProfile(user, { displayName: trimmedPreferred }).catch(() => {});
  }
  return resolvedName;
};

export const loadCloudUserBundle = async (
  user: User,
  signupOptions?: SignupOnboardingOptions
): Promise<{ bundle: ScopedUserBundle; profileDisplayName: string }> => {
  const uid = user.uid;
  const tracker = getTracker(uid);
  const bundle = createDefaultBundle();

  const profileDisplayName = await ensureCloudUserProfile(user, signupOptions?.displayName);

  // 1. Load preferences
  const prefsPath = `users/${uid}/preferences/main`;
  const prefsRef = doc(db, 'users', uid, 'preferences', 'main');
  let prefsSnap;
  try {
    prefsSnap = await getDoc(prefsRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, prefsPath);
  }

  if (prefsSnap.exists()) {
    tracker.hasPrefs = true;
    const p = prefsSnap.data();
    bundle.progress.lastReadJuz = p.lastReadJuz >= 1 && p.lastReadJuz <= 30 ? p.lastReadJuz : null;
    bundle.settings = {
      enableBookmarks: typeof p.enableBookmarks === 'boolean' ? p.enableBookmarks : true,
      autoSaveLastPosition:
        typeof p.autoSaveLastPosition === 'boolean' ? p.autoSaveLastPosition : true,
      enableArchive: typeof p.enableArchive === 'boolean' ? p.enableArchive : true,
      autoArchiveOnComplete:
        typeof p.autoArchiveOnComplete === 'boolean' ? p.autoArchiveOnComplete : false,
      enableCompletionColor:
        typeof p.enableCompletionColor === 'boolean' ? p.enableCompletionColor : true,
      completionColor: ['emerald', 'amber', 'teal', 'indigo'].includes(p.completionColor)
        ? p.completionColor
        : 'emerald',
      autoScrollToAyah: typeof p.autoScrollToAyah === 'boolean' ? p.autoScrollToAyah : true,
      showProgressBars: typeof p.showProgressBars === 'boolean' ? p.showProgressBars : true,
    };
    bundle.darkMode = Boolean(p.darkMode);
    bundle.fontSize = typeof p.fontSize === 'number' ? clamp(p.fontSize, 18, 64) : 34;
    bundle.tafsirFontSize =
      typeof p.tafsirFontSize === 'number' ? clamp(p.tafsirFontSize, 13, 34) : 17;
    bundle.reciterId = typeof p.reciterId === 'string' ? p.reciterId : RECITERS[0].identifier;
    bundle.tafsirId = typeof p.tafsirId === 'string' ? p.tafsirId : TAFSIR_OPTIONS[0].identifier;
    bundle.playbackSpeed =
      typeof p.playbackSpeed === 'number' ? clamp(p.playbackSpeed, 0.5, 2.5) : 1;
    bundle.searchHistory = Array.isArray(p.searchHistory) ? p.searchHistory.slice(0, 6) : [];
  } else {
    if (
      signupOptions?.reciterId &&
      RECITERS.some((r) => r.identifier === signupOptions.reciterId)
    ) {
      bundle.reciterId = signupOptions.reciterId;
    }
    if (
      signupOptions?.completionColor &&
      (['emerald', 'amber', 'teal', 'indigo'] as CompletionColor[]).includes(
        signupOptions.completionColor
      )
    ) {
      bundle.settings.completionColor = signupOptions.completionColor;
    }
    // Initialize clean preferences document for this newly signed-in user
    try {
      await setDoc(prefsRef, {
        ...sanitizePrefsPayload(uid, bundle),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      tracker.hasPrefs = true;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, prefsPath);
    }
  }

  // 2. Load per-Juz states (max 30 Juzs)
  const juzColPath = `users/${uid}/juzStates`;
  let juzDocsSnap;
  try {
    juzDocsSnap = await getDocs(
      query(collection(db, 'users', uid, 'juzStates'), where('ownerId', '==', uid), limit(30))
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, juzColPath);
  }

  const completedJuzs: number[] = [];
  const archivedJuzs: ArchivedJuzEntry[] = [];
  const juzProgress: { [key: number]: JuzProgress } = {};

  juzDocsSnap.forEach((docSnap) => {
    const d = docSnap.data();
    const juzNum = Number(d.juz);
    if (juzNum >= 1 && juzNum <= 30) {
      tracker.knownJuzDocs.add(juzNum);
      if (d.completed) completedJuzs.push(juzNum);
      if (d.archived) {
        archivedJuzs.push({
          juz: juzNum,
          archivedAt: Number(d.archivedAt) || Date.now(),
          completedAt: d.completedAt ? Number(d.completedAt) : undefined,
        });
      }
      if (d.total > 0 || d.lastAyahNumber > 0) {
        juzProgress[juzNum] = {
          lastIndex: Number(d.lastIndex) || 0,
          total: Number(d.total) || 0,
          lastAyahNumber: d.lastAyahNumber > 0 ? Number(d.lastAyahNumber) : undefined,
          lastSurahName: d.lastSurahName || undefined,
          lastNumberInSurah: d.lastNumberInSurah > 0 ? Number(d.lastNumberInSurah) : undefined,
          updatedAt: d.completedAt || d.archivedAt || undefined,
        };
      }
    }
  });

  archivedJuzs.sort((a, b) => b.archivedAt - a.archivedAt);
  bundle.progress.completedJuzs = completedJuzs;
  bundle.progress.archivedJuzs = archivedJuzs;
  bundle.progress.juzProgress = juzProgress;

  // 3. Load saved bookmarks
  const bmColPath = `users/${uid}/bookmarks`;
  let bmDocsSnap;
  try {
    bmDocsSnap = await getDocs(
      query(collection(db, 'users', uid, 'bookmarks'), where('ownerId', '==', uid), limit(100))
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, bmColPath);
  }

  const bookmarks: BookmarkEntry[] = [];
  bmDocsSnap.forEach((docSnap) => {
    const d = docSnap.data();
    const docId = docSnap.id;
    tracker.knownBookmarkDocs.add(docId);
    bookmarks.push({
      id: `${d.juz}:${d.ayahNumber}`,
      juz: Number(d.juz),
      ayahNumber: Number(d.ayahNumber),
      numberInSurah: Number(d.numberInSurah),
      surahName: String(d.surahName || ''),
      ayahSnippet: String(d.ayahSnippet || ''),
      savedAt: Number(d.savedAt) || Date.now(),
    });
  });

  bookmarks.sort((a, b) => b.savedAt - a.savedAt);
  bundle.progress.bookmarks = bookmarks;

  saveLocalScopedBundle(`cloud_${uid}`, bundle);
  return { bundle, profileDisplayName };
};

export const saveCloudPreferences = async (
  uid: string,
  bundle: ScopedUserBundle
): Promise<void> => {
  const tracker = getTracker(uid);
  const path = `users/${uid}/preferences/main`;
  const ref = doc(db, 'users', uid, 'preferences', 'main');
  const payload = sanitizePrefsPayload(uid, bundle);

  if (tracker.hasPrefs) {
    const { ownerId: _omit, ...updatable } = payload;
    try {
      await updateDoc(ref, {
        ...updatable,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
    return;
  }

  let existingSnap;
  try {
    existingSnap = await getDoc(ref);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }

  if (existingSnap.exists()) {
    tracker.hasPrefs = true;
    const { ownerId: _omit, ...updatable } = payload;
    try {
      await updateDoc(ref, {
        ...updatable,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  } else {
    try {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      tracker.hasPrefs = true;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  }
};

export const upsertCloudJuzState = async (
  uid: string,
  juzNum: number,
  state: {
    completed: boolean;
    completedAt: number;
    archived: boolean;
    archivedAt: number;
    lastIndex: number;
    total: number;
    lastAyahNumber: number;
    lastSurahName: string;
    lastNumberInSurah: number;
  },
  updateScope: 'progress' | 'status'
): Promise<void> => {
  if (juzNum < 1 || juzNum > 30) return;
  const tracker = getTracker(uid);
  const juzId = String(juzNum);
  const path = `users/${uid}/juzStates/${juzId}`;
  const ref = doc(db, 'users', uid, 'juzStates', juzId);

  const fullPayload = {
    ownerId: uid,
    juz: juzNum,
    completed: Boolean(state.completed),
    archived: Boolean(state.archived),
    archivedAt: Math.max(0, state.archivedAt || 0),
    completedAt: Math.max(0, state.completedAt || 0),
    lastIndex: clamp(state.lastIndex || 0, 0, 1000),
    total: clamp(state.total || 0, 0, 1000),
    lastAyahNumber: clamp(state.lastAyahNumber || 0, 0, 6236),
    lastSurahName: String(state.lastSurahName || '').slice(0, 80),
    lastNumberInSurah: clamp(state.lastNumberInSurah || 0, 0, 300),
  };

  const buildUpdateFields = () =>
    updateScope === 'progress'
      ? {
          lastIndex: fullPayload.lastIndex,
          total: fullPayload.total,
          lastAyahNumber: fullPayload.lastAyahNumber,
          lastSurahName: fullPayload.lastSurahName,
          lastNumberInSurah: fullPayload.lastNumberInSurah,
          updatedAt: serverTimestamp(),
        }
      : {
          completed: fullPayload.completed,
          completedAt: fullPayload.completedAt,
          archived: fullPayload.archived,
          archivedAt: fullPayload.archivedAt,
          updatedAt: serverTimestamp(),
        };

  if (tracker.knownJuzDocs.has(juzNum)) {
    try {
      await updateDoc(ref, buildUpdateFields());
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
    return;
  }

  let snap;
  try {
    snap = await getDoc(ref);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }

  if (snap.exists()) {
    tracker.knownJuzDocs.add(juzNum);
    try {
      await updateDoc(ref, buildUpdateFields());
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  } else {
    try {
      await setDoc(ref, {
        ...fullPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      tracker.knownJuzDocs.add(juzNum);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  }
};

export const saveCloudBookmark = async (
  uid: string,
  entry: BookmarkEntry
): Promise<void> => {
  const tracker = getTracker(uid);
  const docId = `${entry.juz}_${entry.ayahNumber}`;
  const path = `users/${uid}/bookmarks/${docId}`;
  const ref = doc(db, 'users', uid, 'bookmarks', docId);

  const snippet = (entry.ayahSnippet || 'آية').slice(0, 200);
  const surahName = (entry.surahName || 'سورة').slice(0, 80);

  if (tracker.knownBookmarkDocs.has(docId)) {
    try {
      await updateDoc(ref, {
        savedAt: Math.max(0, entry.savedAt),
        ayahSnippet: snippet,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
    return;
  }

  try {
    await setDoc(ref, {
      ownerId: uid,
      juz: clamp(entry.juz, 1, 30),
      ayahNumber: clamp(entry.ayahNumber, 1, 6236),
      numberInSurah: clamp(entry.numberInSurah, 1, 300),
      surahName,
      ayahSnippet: snippet,
      savedAt: Math.max(0, entry.savedAt),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    tracker.knownBookmarkDocs.add(docId);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
};

export const deleteCloudBookmark = async (
  uid: string,
  juz: number,
  ayahNumber: number
): Promise<void> => {
  const tracker = getTracker(uid);
  const docId = `${juz}_${ayahNumber}`;
  const path = `users/${uid}/bookmarks/${docId}`;
  const ref = doc(db, 'users', uid, 'bookmarks', docId);

  try {
    await deleteDoc(ref);
    tracker.knownBookmarkDocs.delete(docId);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
};

export const clearAllCloudBookmarks = async (
  uid: string,
  bookmarks: BookmarkEntry[]
): Promise<void> => {
  await Promise.all(
    bookmarks.map((b) => deleteCloudBookmark(uid, b.juz, b.ayahNumber))
  );
};

export const resetAllCloudUserProgress = async (
  uid: string,
  bundle: ScopedUserBundle
): Promise<void> => {
  const tracker = getTracker(uid);
  const juzColPath = `users/${uid}/juzStates`;
  const bmColPath = `users/${uid}/bookmarks`;
  const juzCol = collection(db, 'users', uid, 'juzStates');
  const bmCol = collection(db, 'users', uid, 'bookmarks');

  let juzSnap;
  try {
    juzSnap = await getDocs(query(juzCol, where('ownerId', '==', uid), limit(30)));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, juzColPath);
  }

  let bmSnap;
  try {
    bmSnap = await getDocs(query(bmCol, where('ownerId', '==', uid), limit(100)));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, bmColPath);
  }

  await Promise.all([
    ...juzSnap.docs.map(async (d) => {
      try {
        await deleteDoc(d.ref);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${uid}/juzStates/${d.id}`);
      }
    }),
    ...bmSnap.docs.map(async (d) => {
      try {
        await deleteDoc(d.ref);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${uid}/bookmarks/${d.id}`);
      }
    }),
  ]);

  tracker.knownJuzDocs.clear();
  tracker.knownBookmarkDocs.clear();
  await saveCloudPreferences(uid, bundle);
};
