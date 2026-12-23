export type WaqfAuthority = 'sunni' | 'shia';

export type FivePrayerId = 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';

export interface PrayerLocation {
  name: string;
  country?: string;
  latitude: number;
  longitude: number;
  source: 'preset' | 'gps' | 'search';
}

export type PrayerAlertsMap = Record<FivePrayerId, boolean>;
export type PrayerOffsetsMap = Record<FivePrayerId, number>;

export interface PrayerTimeEntry {
  id: FivePrayerId;
  order: number;
  label: string;
  time24: string;
  time12: string;
  minutesFromMidnight: number;
  originalTime24?: string;
  originalTime12?: string;
  offsetMinutes?: number;
}

export interface PrayerTimesResult {
  prayers: PrayerTimeEntry[];
  sunrise24: string;
  sunrise12: string;
  hijriDate: string;
  gregorianDate: string;
  weekdayAr: string;
  timezone: string;
  waqf: WaqfAuthority;
}

export interface PrayerPrefs {
  waqf: WaqfAuthority;
  location: PrayerLocation;
  takbirEnabled: boolean;
  takbirVolume: number; // 0 to 1
  desktopNotificationEnabled: boolean;
  prayerAlerts: PrayerAlertsMap;
  prayerOffsets: PrayerOffsetsMap;
}

export const PRESET_PRAYER_CITIES: PrayerLocation[] = [
  { name: 'بغداد', country: 'العراق', latitude: 33.3152, longitude: 44.3661, source: 'preset' },
  { name: 'النجف الأشرف', country: 'العراق', latitude: 32.0259, longitude: 44.3462, source: 'preset' },
  { name: 'كربلاء المقدسة', country: 'العراق', latitude: 32.616, longitude: 44.0249, source: 'preset' },
  { name: 'البصرة', country: 'العراق', latitude: 30.5085, longitude: 47.7804, source: 'preset' },
  { name: 'الموصل', country: 'العراق', latitude: 36.335, longitude: 43.1189, source: 'preset' },
  { name: 'أربيل', country: 'العراق', latitude: 36.1911, longitude: 44.0092, source: 'preset' },
  { name: 'كركوك', country: 'العراق', latitude: 35.4681, longitude: 44.3922, source: 'preset' },
  { name: 'الحلة', country: 'العراق', latitude: 32.4637, longitude: 44.4196, source: 'preset' },
  { name: 'الناصرية', country: 'العراق', latitude: 31.0439, longitude: 46.2573, source: 'preset' },
  { name: 'السماوة', country: 'العراق', latitude: 31.332, longitude: 45.2944, source: 'preset' },
  { name: 'العمارة', country: 'العراق', latitude: 31.8356, longitude: 47.1448, source: 'preset' },
  { name: 'الكوت', country: 'العراق', latitude: 32.5128, longitude: 45.8182, source: 'preset' },
  { name: 'الديوانية', country: 'العراق', latitude: 31.9929, longitude: 44.9255, source: 'preset' },
  { name: 'بعقوبة', country: 'العراق', latitude: 33.7481, longitude: 44.6436, source: 'preset' },
  { name: 'الرمادي', country: 'العراق', latitude: 33.4258, longitude: 43.2992, source: 'preset' },
  { name: 'سامراء', country: 'العراق', latitude: 34.1983, longitude: 43.8742, source: 'preset' },
  { name: 'السليمانية', country: 'العراق', latitude: 35.565, longitude: 45.4329, source: 'preset' },
  { name: 'مكة المكرمة', country: 'السعودية', latitude: 21.3891, longitude: 39.8579, source: 'preset' },
  { name: 'المدينة المنورة', country: 'السعودية', latitude: 24.5247, longitude: 39.5692, source: 'preset' },
  { name: 'الرياض', country: 'السعودية', latitude: 24.7136, longitude: 46.6753, source: 'preset' },
  { name: 'القاهرة', country: 'مصر', latitude: 30.0444, longitude: 31.2357, source: 'preset' },
  { name: 'بيروت', country: 'لبنان', latitude: 33.8938, longitude: 35.5018, source: 'preset' },
  { name: 'عمّان', country: 'الأردن', latitude: 31.9539, longitude: 35.9106, source: 'preset' },
  { name: 'الكويت', country: 'الكويت', latitude: 29.3759, longitude: 47.9774, source: 'preset' },
  { name: 'الدوحة', country: 'قطر', latitude: 25.2854, longitude: 51.531, source: 'preset' },
  { name: 'المنامة', country: 'البحرين', latitude: 26.2285, longitude: 50.586, source: 'preset' },
  { name: 'أبوظبي', country: 'الإمارات', latitude: 24.4539, longitude: 54.3773, source: 'preset' },
  { name: 'دمشق', country: 'سوريا', latitude: 33.5138, longitude: 36.2765, source: 'preset' },
  { name: 'طهران', country: 'إيران', latitude: 35.6892, longitude: 51.389, source: 'preset' },
  { name: 'إسطنبول', country: 'تركيا', latitude: 41.0082, longitude: 28.9784, source: 'preset' },
  { name: 'لندن', country: 'المملكة المتحدة', latitude: 51.5072, longitude: -0.1276, source: 'preset' },
];

const PRAYER_PREFS_STORAGE_KEY = 'quran_prayer_prefs_v1';
const TAKBIR_NOTIFIED_STORAGE_KEY = 'quran_takbir_notified_v1';
const PRAYER_TIMES_CACHE_STORAGE_KEY = 'quran_prayer_times_cache_v1';

export const MAX_PRAYER_OFFSET_MINUTES = 180;

export const DEFAULT_PRAYER_ALERTS: PrayerAlertsMap = {
  Fajr: true,
  Dhuhr: true,
  Asr: true,
  Maghrib: true,
  Isha: true,
};

export const DEFAULT_PRAYER_OFFSETS: PrayerOffsetsMap = {
  Fajr: 0,
  Dhuhr: 0,
  Asr: 0,
  Maghrib: 0,
  Isha: 0,
};

const FIVE_PRAYER_IDS: FivePrayerId[] = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

export const clampOffsetMinutes = (val: unknown): number => {
  if (typeof val !== 'number' || !Number.isFinite(val)) return 0;
  return Math.max(-MAX_PRAYER_OFFSET_MINUTES, Math.min(MAX_PRAYER_OFFSET_MINUTES, Math.round(val)));
};

const sanitizePrayerAlerts = (raw: any): PrayerAlertsMap => {
  const result: PrayerAlertsMap = { ...DEFAULT_PRAYER_ALERTS };
  if (raw && typeof raw === 'object') {
    for (const id of FIVE_PRAYER_IDS) {
      if (typeof raw[id] === 'boolean') {
        result[id] = raw[id];
      }
    }
  }
  return result;
};

const sanitizePrayerOffsets = (raw: any): PrayerOffsetsMap => {
  const result: PrayerOffsetsMap = { ...DEFAULT_PRAYER_OFFSETS };
  if (raw && typeof raw === 'object') {
    for (const id of FIVE_PRAYER_IDS) {
      if (typeof raw[id] === 'number' && Number.isFinite(raw[id])) {
        result[id] = clampOffsetMinutes(raw[id]);
      }
    }
  }
  return result;
};

const clampVolume = (val: unknown, fallback = 0.7): number => {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(0, Math.min(1, val));
};

const FIVE_PRAYER_LABELS: { id: FivePrayerId; label: string; order: number }[] = [
  { id: 'Fajr', label: 'الفجر', order: 1 },
  { id: 'Dhuhr', label: 'الظهر', order: 2 },
  { id: 'Asr', label: 'العصر', order: 3 },
  { id: 'Maghrib', label: 'المغرب', order: 4 },
  { id: 'Isha', label: 'العشاء', order: 5 },
];

const prayerCache = new Map<string, PrayerTimesResult>();

const readPersistedPrayerCache = (cacheKey: string): PrayerTimesResult | null => {
  try {
    const raw = localStorage.getItem(PRAYER_TIMES_CACHE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const entry = parsed?.[cacheKey];
    if (entry && Array.isArray(entry.prayers) && entry.prayers.length === 5) {
      return entry as PrayerTimesResult;
    }
    return null;
  } catch {
    return null;
  }
};

const writePersistedPrayerCache = (cacheKey: string, result: PrayerTimesResult): void => {
  try {
    const raw = localStorage.getItem(PRAYER_TIMES_CACHE_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    const store: Record<string, PrayerTimesResult> =
      parsed && typeof parsed === 'object' ? parsed : {};
    store[cacheKey] = result;
    const keys = Object.keys(store);
    if (keys.length > 6) {
      for (const oldKey of keys.slice(0, keys.length - 6)) {
        delete store[oldKey];
      }
    }
    localStorage.setItem(PRAYER_TIMES_CACHE_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage write errors
  }
};

export const loadPrayerPrefs = (): PrayerPrefs => {
  const fallback: PrayerPrefs = {
    waqf: 'sunni',
    location: PRESET_PRAYER_CITIES[0],
    takbirEnabled: true,
    takbirVolume: 0.7,
    desktopNotificationEnabled: false,
    prayerAlerts: { ...DEFAULT_PRAYER_ALERTS },
    prayerOffsets: { ...DEFAULT_PRAYER_OFFSETS },
  };
  try {
    const raw = localStorage.getItem(PRAYER_PREFS_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    const waqf: WaqfAuthority = parsed?.waqf === 'shia' ? 'shia' : 'sunni';
    const takbirEnabled =
      typeof parsed?.takbirEnabled === 'boolean' ? parsed.takbirEnabled : true;
    const takbirVolume = clampVolume(parsed?.takbirVolume, 0.7);
    const desktopNotificationEnabled =
      typeof parsed?.desktopNotificationEnabled === 'boolean'
        ? parsed.desktopNotificationEnabled
        : false;
    const prayerAlerts = sanitizePrayerAlerts(parsed?.prayerAlerts);
    const prayerOffsets = sanitizePrayerOffsets(parsed?.prayerOffsets);
    const loc = parsed?.location;
    if (
      loc &&
      typeof loc.name === 'string' &&
      typeof loc.latitude === 'number' &&
      typeof loc.longitude === 'number' &&
      Number.isFinite(loc.latitude) &&
      Number.isFinite(loc.longitude)
    ) {
      return {
        waqf,
        takbirEnabled,
        takbirVolume,
        desktopNotificationEnabled,
        prayerAlerts,
        prayerOffsets,
        location: {
          name: loc.name,
          country: typeof loc.country === 'string' ? loc.country : undefined,
          latitude: loc.latitude,
          longitude: loc.longitude,
          source:
            loc.source === 'gps' || loc.source === 'search' || loc.source === 'preset'
              ? loc.source
              : 'preset',
        },
      };
    }
    return {
      waqf,
      takbirEnabled,
      takbirVolume,
      desktopNotificationEnabled,
      prayerAlerts,
      prayerOffsets,
      location: PRESET_PRAYER_CITIES[0],
    };
  } catch {
    return fallback;
  }
};

export const savePrayerPrefs = (prefs: PrayerPrefs): void => {
  try {
    localStorage.setItem(
      PRAYER_PREFS_STORAGE_KEY,
      JSON.stringify({
        ...prefs,
        takbirVolume: clampVolume(prefs.takbirVolume, 0.7),
        prayerAlerts: sanitizePrayerAlerts(prefs.prayerAlerts),
        prayerOffsets: sanitizePrayerOffsets(prefs.prayerOffsets),
      })
    );
  } catch {
    // Ignore storage write errors
  }
};

export const getPrayerDateKey = (date: Date = new Date()): string => {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

export const hasNotifiedPrayer = (key: string): boolean => {
  try {
    const raw = localStorage.getItem(TAKBIR_NOTIFIED_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.includes(key);
  } catch {
    return false;
  }
};

export const markPrayerNotified = (key: string): void => {
  try {
    const todayPrefix = `${getPrayerDateKey()}:`;
    const raw = localStorage.getItem(TAKBIR_NOTIFIED_STORAGE_KEY);
    const existing: string[] = raw ? JSON.parse(raw) : [];
    const filtered = Array.isArray(existing)
      ? existing.filter((k) => typeof k === 'string' && k.startsWith(todayPrefix))
      : [];
    if (!filtered.includes(key)) {
      filtered.push(key);
    }
    localStorage.setItem(TAKBIR_NOTIFIED_STORAGE_KEY, JSON.stringify(filtered.slice(-20)));
  } catch {
    // Ignore storage write errors
  }
};

const cleanTimeStr = (raw: string): string => {
  const match = String(raw || '').match(/(\d{1,2}:\d{2})/);
  return match ? match[1].padStart(5, '0') : '00:00';
};

const toMinutes = (time24: string): number => {
  const [h, m] = time24.split(':').map((n) => parseInt(n, 10));
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return h * 60 + m;
};

const minutesToTime24 = (totalMinutes: number): string => {
  const wrapped = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

const format12hArabic = (time24: string): string => {
  const [hRaw, mRaw] = time24.split(':').map((n) => parseInt(n, 10));
  if (!Number.isFinite(hRaw) || !Number.isFinite(mRaw)) return time24;
  const period = hRaw >= 12 ? 'م' : 'ص';
  const h12 = hRaw % 12 === 0 ? 12 : hRaw % 12;
  return `${h12}:${String(mRaw).padStart(2, '0')} ${period}`;
};

export const formatOffsetLabel = (offset: number): string => {
  const safe = clampOffsetMinutes(offset);
  if (safe === 0) return 'تلقائي';
  return safe > 0 ? `+${safe} د` : `${safe} د`;
};

export const applyPrayerOffsets = (
  prayers: PrayerTimeEntry[],
  offsets: PrayerOffsetsMap
): PrayerTimeEntry[] => {
  return prayers.map((prayer) => {
    const offsetMinutes = clampOffsetMinutes(offsets?.[prayer.id] ?? 0);
    if (offsetMinutes === 0) {
      return {
        ...prayer,
        originalTime24: prayer.time24,
        originalTime12: prayer.time12,
        offsetMinutes: 0,
      };
    }
    const adjustedMinutes = ((prayer.minutesFromMidnight + offsetMinutes) % 1440 + 1440) % 1440;
    const adjusted24 = minutesToTime24(adjustedMinutes);
    return {
      ...prayer,
      originalTime24: prayer.time24,
      originalTime12: prayer.time12,
      offsetMinutes,
      minutesFromMidnight: adjustedMinutes,
      time24: adjusted24,
      time12: format12hArabic(adjusted24),
    };
  });
};

export const computeOffsetForCustomTime = (originalTime24: string, targetTime24: string): number => {
  const orig = toMinutes(originalTime24);
  const target = toMinutes(targetTime24);
  let diff = target - orig;
  if (diff > 720) diff -= 1440;
  if (diff < -720) diff += 1440;
  return clampOffsetMinutes(diff);
};

const formatDateParam = (date: Date): string => {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
};

export const fetchPrayerTimes = async ({
  latitude,
  longitude,
  waqf,
  date = new Date(),
}: {
  latitude: number;
  longitude: number;
  waqf: WaqfAuthority;
  date?: Date;
}): Promise<PrayerTimesResult> => {
  const dateStr = formatDateParam(date);
  const cacheKey = `${dateStr}:${latitude.toFixed(3)}:${longitude.toFixed(3)}:${waqf}`;
  const cached = prayerCache.get(cacheKey);
  if (cached) return cached;

  const persisted = readPersistedPrayerCache(cacheKey);
  if (persisted) {
    prayerCache.set(cacheKey, persisted);
    return persisted;
  }

  // Sunni Waqf: Muslim World League (18° Fajr, 0° Sunset Maghrib, 17° Isha, Standard Asr)
  // Shia Waqf: Jafari / Leva Institute (16° Fajr, 4° below horizon Maghrib, 14° Isha, Jafari Midnight)
  const method = waqf === 'shia' ? 0 : 3;
  const midnightMode = waqf === 'shia' ? 1 : 0;

  const url = `https://api.aladhan.com/v1/timings/${dateStr}?latitude=${encodeURIComponent(
    latitude
  )}&longitude=${encodeURIComponent(longitude)}&method=${method}&school=0&midnightMode=${midnightMode}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('تعذر جلب أوقات الصلاة من الخادم');
  }

  const json = await response.json();
  const data = json?.data;
  const timings = data?.timings;

  if (!timings) {
    throw new Error('بيانات أوقات الصلاة غير متوفرة حالياً');
  }

  const prayers: PrayerTimeEntry[] = FIVE_PRAYER_LABELS.map((item) => {
    const time24 = cleanTimeStr(timings[item.id]);
    return {
      id: item.id,
      order: item.order,
      label: item.label,
      time24,
      time12: format12hArabic(time24),
      minutesFromMidnight: toMinutes(time24),
    };
  });

  const sunrise24 = cleanTimeStr(timings.Sunrise);
  const sunrise12 = format12hArabic(sunrise24);

  const hijri = data?.date?.hijri;
  const weekdayAr = hijri?.weekday?.ar || '';
  const hijriDate = hijri
    ? `${hijri.day} ${hijri.month?.ar || ''} ${hijri.year} هـ`.trim()
    : '';
  const gregorianDate = data?.date?.gregorian?.date || dateStr;
  const timezone = data?.meta?.timezone || '';

  const result: PrayerTimesResult = {
    prayers,
    sunrise24,
    sunrise12,
    hijriDate,
    gregorianDate,
    weekdayAr,
    timezone,
    waqf,
  };

  prayerCache.set(cacheKey, result);
  writePersistedPrayerCache(cacheKey, result);
  return result;
};

export const searchPrayerCities = async (query: string): Promise<PrayerLocation[]> => {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const presetMatches = PRESET_PRAYER_CITIES.filter(
    (c) =>
      c.name.includes(trimmed) ||
      (c.country && c.country.includes(trimmed))
  );

  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      trimmed
    )}&count=6&language=ar&format=json`;
    const res = await fetch(url);
    if (!res.ok) return presetMatches;
    const json = await res.json();
    const remoteResults: PrayerLocation[] = Array.isArray(json?.results)
      ? json.results
          .filter(
            (r: any) =>
              typeof r?.name === 'string' &&
              typeof r?.latitude === 'number' &&
              typeof r?.longitude === 'number'
          )
          .map((r: any) => ({
            name: String(r.name),
            country: [r.admin1, r.country].filter(Boolean).join('، ') || undefined,
            latitude: Number(r.latitude),
            longitude: Number(r.longitude),
            source: 'search' as const,
          }))
      : [];

    const combined = [...presetMatches];
    for (const remote of remoteResults) {
      const duplicate = combined.some(
        (item) =>
          Math.abs(item.latitude - remote.latitude) < 0.08 &&
          Math.abs(item.longitude - remote.longitude) < 0.08
      );
      if (!duplicate) combined.push(remote);
    }
    return combined.slice(0, 8);
  } catch {
    return presetMatches;
  }
};

export const reverseGeocodeLocation = async (
  latitude: number,
  longitude: number
): Promise<PrayerLocation> => {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4500);
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
        latitude
      )}&lon=${encodeURIComponent(longitude)}&accept-language=ar`,
      { signal: controller.signal }
    );
    clearTimeout(timeout);
    if (res.ok) {
      const data = await res.json();
      const addr = data?.address || {};
      const cityName =
        addr.city ||
        addr.town ||
        addr.village ||
        addr.state_district ||
        addr.state ||
        'موقعي الحالي';
      const country = addr.country || undefined;
      return {
        name: String(cityName),
        country: country ? String(country) : undefined,
        latitude,
        longitude,
        source: 'gps',
      };
    }
  } catch {
    // Fall back to coordinate label
  }

  return {
    name: `موقعي الحالي (${latitude.toFixed(2)}°، ${longitude.toFixed(2)}°)`,
    latitude,
    longitude,
    source: 'gps',
  };
};

export const getNextPrayerCountdown = (
  prayers: PrayerTimeEntry[],
  now: Date
): { nextPrayer: PrayerTimeEntry; remainingText: string } | null => {
  if (!prayers.length) return null;
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  let next = prayers.find((p) => p.minutesFromMidnight > nowMinutes);
  let diffMinutes: number;

  if (next) {
    diffMinutes = next.minutesFromMidnight - nowMinutes;
  } else {
    next = prayers[0];
    diffMinutes = 24 * 60 - nowMinutes + next.minutesFromMidnight;
  }

  const hours = Math.floor(diffMinutes / 60);
  const mins = diffMinutes % 60;

  let remainingText = '';
  if (hours > 0 && mins > 0) {
    remainingText = `بعد ${hours} س و ${mins} د`;
  } else if (hours > 0) {
    remainingText = `بعد ${hours} ساعة`;
  } else {
    remainingText = `بعد ${mins} دقيقة`;
  }

  return { nextPrayer: next, remainingText };
};
