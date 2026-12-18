import { Ayah, JuzData, Reciter, Tafsir } from '../types';
import { SURAHS, SurahMeta } from '../data/surahs';

const BASE_URL = 'https://api.alquran.cloud/v1';
const TAFSIR_CDN_URL = 'https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir';

export interface SearchResult {
  number: number;
  text: string;
  surah: {
    number: number;
    name: string;
    englishName: string;
  };
  numberInSurah: number;
  juz: number;
}

interface IndexedAyah extends SearchResult {
  normalizedText: string;
  normalizedWords: string[];
}

const juzMemoryCache = new Map<number, JuzData>();
let quranIndexCache: IndexedAyah[] | null = null;
let quranIndexPromise: Promise<IndexedAyah[]> | null = null;

export const normalizeArabic = (text: string): string => {
  if (!text) return '';
  return text
    .replace(/\uFEFF/g, '')
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^\u0600-\u06FF0-9a-zA-Z\s:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

const loadQuranSearchIndex = async (): Promise<IndexedAyah[]> => {
  if (quranIndexCache) return quranIndexCache;
  if (quranIndexPromise) return quranIndexPromise;

  quranIndexPromise = (async () => {
    const response = await fetch(`${BASE_URL}/quran/quran-simple-clean`);
    if (!response.ok) {
      throw new Error('تعذر تحميل فهرس البحث القرآني');
    }
    const payload = await response.json();
    if (payload.code !== 200 || !Array.isArray(payload.data?.surahs)) {
      throw new Error('بيانات فهرس البحث غير صالحة');
    }

    const indexed: IndexedAyah[] = [];
    for (const surah of payload.data.surahs) {
      const surahInfo = {
        number: surah.number,
        name: surah.name,
        englishName: surah.englishName,
      };
      for (const ayah of surah.ayahs || []) {
        const cleanText = String(ayah.text || '').replace(/\uFEFF/g, '').trim();
        const normalizedText = normalizeArabic(cleanText);
        indexed.push({
          number: ayah.number,
          text: cleanText,
          surah: surahInfo,
          numberInSurah: ayah.numberInSurah,
          juz: ayah.juz,
          normalizedText,
          normalizedWords: normalizedText ? normalizedText.split(' ') : [],
        });
      }
    }

    quranIndexCache = indexed;
    return indexed;
  })().catch((err) => {
    quranIndexPromise = null;
    throw err;
  });

  return quranIndexPromise;
};

export const prefetchSearchIndex = (): void => {
  loadQuranSearchIndex().catch(() => {
    // Will retry on next search call
  });
};

export const fetchJuz = async (juzNumber: number): Promise<JuzData> => {
  const cached = juzMemoryCache.get(juzNumber);
  if (cached) return cached;

  const response = await fetch(`${BASE_URL}/juz/${juzNumber}/quran-uthmani`);
  if (!response.ok) {
    throw new Error('تعذر الاتصال بخادم المصحف');
  }
  const data = await response.json();
  if (data.code === 200 && data.data) {
    juzMemoryCache.set(juzNumber, data.data);
    return data.data;
  }
  throw new Error('فشل تحميل بيانات الجزء');
};

export interface TafsirPageResult {
  text: string;
  page: number;
  totalPages: number;
}

export const fetchAyahTafsirPage = async (
  ayah: Ayah,
  tafsir: Tafsir,
  page = 1
): Promise<TafsirPageResult> => {
  if (tafsir.source === 'shia' && tafsir.altafsirId) {
    const params = new URLSearchParams({
      tafsirId: String(tafsir.altafsirId),
      surah: String(ayah.surah.number),
      ayah: String(ayah.numberInSurah),
      page: String(page),
    });
    const response = await fetch(`/api/tafsir?${params.toString()}`);
    if (!response.ok) {
      throw new Error('تعذر تحميل التفسير');
    }
    const data = (await response.json()) as Partial<TafsirPageResult>;
    if (data?.text) {
      return {
        text: data.text,
        page: typeof data.page === 'number' ? data.page : page,
        totalPages: typeof data.totalPages === 'number' ? data.totalPages : 1,
      };
    }
    throw new Error('لم يتم العثور على التفسير لهذه الآية');
  }

  if (tafsir.source === 'spa5k' && tafsir.slug) {
    try {
      const response = await fetch(
        `${TAFSIR_CDN_URL}/${tafsir.slug}/${ayah.surah.number}/${ayah.numberInSurah}.json`
      );
      if (response.ok) {
        const data = await response.json();
        if (data?.text) {
          return { text: data.text, page: 1, totalPages: 1 };
        }
      }
    } catch {
      // Fall through to Al-Quran Cloud fallback below
    }
  }

  const editionId = tafsir.source === 'alquran' ? tafsir.identifier : 'ar.muyassar';
  const response = await fetch(`${BASE_URL}/ayah/${ayah.number}/${editionId}`);
  if (!response.ok) {
    throw new Error('تعذر تحميل التفسير');
  }
  const data = await response.json();
  if (data.code === 200 && data.data?.text) {
    return { text: data.data.text, page: 1, totalPages: 1 };
  }
  throw new Error('لم يتم العثور على التفسير لهذه الآية');
};

export const fetchAyahTafsir = async (ayah: Ayah, tafsir: Tafsir): Promise<string> => {
  const result = await fetchAyahTafsirPage(ayah, tafsir, 1);
  return result.text;
};

export const fetchAyahByReference = async (reference: string): Promise<SearchResult | null> => {
  const match = reference.trim().match(/^(\d+):(\d+)$/);
  if (match) {
    const surahNum = Number(match[1]);
    const ayahNum = Number(match[2]);
    try {
      const index = await loadQuranSearchIndex();
      const found = index.find(
        (item) => item.surah.number === surahNum && item.numberInSurah === ayahNum
      );
      if (found) return found;
    } catch {
      // Fall through to direct API lookup
    }
  }

  try {
    const response = await fetch(`${BASE_URL}/ayah/${encodeURIComponent(reference)}/quran-simple-clean`);
    const data = await response.json();
    if (data.code === 200 && data.data) {
      return data.data;
    }
  } catch {
    return null;
  }
  return null;
};

export const searchQuran = async (keyword: string): Promise<SearchResult[]> => {
  const normalizedQuery = normalizeArabic(keyword);
  if (!normalizedQuery || normalizedQuery.length < 2) return [];

  try {
    const index = await loadQuranSearchIndex();
    const queryTokens = normalizedQuery.split(' ').filter(Boolean);
    const exactWordMatches: IndexedAyah[] = [];
    const prefixWordMatches: IndexedAyah[] = [];
    const substringMatches: IndexedAyah[] = [];

    for (const item of index) {
      if (queryTokens.length === 1) {
        const token = queryTokens[0];
        if (!item.normalizedText.includes(token)) continue;
        if (item.normalizedWords.some((w) => w === token)) {
          exactWordMatches.push(item);
        } else if (item.normalizedWords.some((w) => w.startsWith(token))) {
          prefixWordMatches.push(item);
        } else {
          substringMatches.push(item);
        }
      } else {
        if (item.normalizedText.includes(normalizedQuery)) {
          exactWordMatches.push(item);
        } else if (queryTokens.every((tok) => item.normalizedText.includes(tok))) {
          substringMatches.push(item);
        }
      }
    }

    return [...exactWordMatches, ...prefixWordMatches, ...substringMatches];
  } catch (error) {
    console.error('Local search index error, attempting API fallback:', error);
    try {
      const cleanKeyword = keyword.trim();
      const response = await fetch(
        `${BASE_URL}/search/${encodeURIComponent(cleanKeyword)}/all/quran-simple-clean`
      );
      const data = await response.json();
      if (data.code === 200 && data.data && Array.isArray(data.data.matches)) {
        return data.data.matches;
      }
    } catch {
      // Ignore fallback error
    }
    return [];
  }
};

export const searchSurahs = (keyword: string): SurahMeta[] => {
  const trimmed = keyword.trim();
  if (!trimmed) return SURAHS;

  const numericMatch = trimmed.match(/^\d{1,3}$/);
  if (numericMatch) {
    const num = Number(numericMatch[0]);
    const exactByNum = SURAHS.filter((s) => s.number === num);
    if (exactByNum.length > 0) return exactByNum;
  }

  let normalizedQuery = normalizeArabic(trimmed).replace(/^سوره\s+/, '').trim();
  if (!normalizedQuery) return SURAHS;

  const lowerLatin = trimmed.toLowerCase();
  const exact: SurahMeta[] = [];
  const startsWith: SurahMeta[] = [];
  const includes: SurahMeta[] = [];

  for (const surah of SURAHS) {
    const normFull = normalizeArabic(surah.name);
    const normShort = normFull.replace(/^سوره\s+/, '').trim();
    const eng = surah.englishName.toLowerCase();

    if (normShort === normalizedQuery || normFull === normalizedQuery || eng === lowerLatin) {
      exact.push(surah);
    } else if (
      normShort.startsWith(normalizedQuery) ||
      normFull.startsWith(normalizedQuery) ||
      eng.startsWith(lowerLatin)
    ) {
      startsWith.push(surah);
    } else if (
      normShort.includes(normalizedQuery) ||
      normFull.includes(normalizedQuery) ||
      eng.includes(lowerLatin)
    ) {
      includes.push(surah);
    }
  }

  return [...exact, ...startsWith, ...includes];
};

const pad3 = (num: number): string => String(num).padStart(3, '0');

export const getAudioUrls = (ayah: Ayah, reciter: Reciter): string[] => {
  const surahStr = pad3(ayah.surah.number);
  const ayahStr = pad3(ayah.numberInSurah);
  const urls: string[] = [
    `https://everyayah.com/data/${reciter.everyayahFolder}/${surahStr}${ayahStr}.mp3`,
  ];

  if (reciter.islamicNetworkBitrate) {
    urls.push(
      `https://cdn.islamic.network/quran/audio/${reciter.islamicNetworkBitrate}/${reciter.identifier}/${ayah.number}.mp3`
    );
  }

  return urls;
};

export const getAudioUrl = (ayah: Ayah, reciter: Reciter): string => {
  return getAudioUrls(ayah, reciter)[0];
};
