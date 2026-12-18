import type { IncomingMessage, ServerResponse } from 'http';

export interface ShiaTafsirPayload {
  text: string;
  page: number;
  totalPages: number;
}

const ALLOWED_ALTAFSIR_IDS = new Set([56, 3, 39, 41, 110, 38]);

function decodeEntities(str: string): string {
  return str
    .replace(/&#(\d+);/g, (_, n) => {
      const code = Number(n);
      return Number.isFinite(code) && code >= 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : '';
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => {
      const code = parseInt(h, 16);
      return Number.isFinite(code) && code >= 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : '';
    })
    .replace(/&nbsp;/gi, ' ')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>');
}

function parseAltafsirHtml(html: string): { text: string; totalPages: number } {
  const safeHtml = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '');

  const ayahTextIdx = safeHtml.search(/id=["']?AyahText["']?/i);
  if (ayahTextIdx === -1) return { text: '', totalPages: 1 };

  const h2EndIdx = safeHtml.indexOf('</H2>', ayahTextIdx);
  const h2EndAlt = h2EndIdx !== -1 ? h2EndIdx : safeHtml.indexOf('</h2>', ayahTextIdx);
  if (h2EndAlt === -1) return { text: '', totalPages: 1 };

  const afterHeader = safeHtml.slice(h2EndAlt + 5);
  const centerIdx = afterHeader.search(/<center>/i);
  const bodyHtml = centerIdx !== -1 ? afterHeader.slice(0, centerIdx) : afterHeader.slice(0, 14000);

  const pageNums = [...afterHeader.matchAll(/InnerLink_onchange\(\d+,\s*(\d+)\s*,/gi)].map((m) =>
    Number(m[1])
  );
  const totalPages = pageNums.length > 0 ? Math.max(1, ...pageNums) : 1;

  const text = decodeEntities(
    bodyHtml
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>/gi, '\n')
      .replace(/<\/div>/gi, '\n')
      .replace(/<[^>]+>/g, '')
  )
    .replace(/([^\s({\u00AB])\{/g, '$1 {')
    .replace(/\}([^\s)}\u00BB،.؛:])/g, '} $1')
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return { text, totalPages };
}

async function fetchMajmaFallback(surah: number, ayah: number): Promise<string> {
  const response = await fetch('https://tathirquran-mcp.autocraftpro1.workers.dev/mcp', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: surah * 1000 + ayah,
      method: 'tools/call',
      params: { name: 'get_tafsir', arguments: { surah, ayah } },
    }),
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) return '';
  const data = (await response.json()) as {
    result?: { content?: Array<{ text?: string }> };
  };
  const rawText = data?.result?.content?.[0]?.text;
  if (!rawText) return '';
  const parsed = JSON.parse(rawText) as { found?: boolean; tafsir_arabic?: string };
  return parsed?.found && parsed?.tafsir_arabic ? parsed.tafsir_arabic.trim() : '';
}

export async function fetchShiaTafsir(params: {
  tafsirId: number;
  surah: number;
  ayah: number;
  page?: number;
}): Promise<ShiaTafsirPayload> {
  const { tafsirId, surah, ayah, page = 1 } = params;
  if (!ALLOWED_ALTAFSIR_IDS.has(tafsirId)) {
    throw new Error('معرف التفسير غير مدعوم');
  }
  if (!Number.isInteger(surah) || surah < 1 || surah > 114) {
    throw new Error('رقم السورة غير صالح');
  }
  if (!Number.isInteger(ayah) || ayah < 1 || ayah > 286) {
    throw new Error('رقم الآية غير صالح');
  }
  const safePage = Number.isInteger(page) && page >= 1 && page <= 100 ? page : 1;

  const url = `https://www.altafsir.com/Tafasir.asp?tMadhNo=4&tTafsirNo=${tafsirId}&tSoraNo=${surah}&tAyahNo=${ayah}&tDisplay=yes&Page=${safePage}&Size=1&LanguageId=1`;
  const upstream = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; QuranJuzReader/1.0)',
      Accept: 'text/html,application/xhtml+xml',
    },
    signal: AbortSignal.timeout(10000),
  });

  if (!upstream.ok) {
    throw new Error(`تعذر الاتصال بمصدر التفسير (${upstream.status})`);
  }

  const buffer = await upstream.arrayBuffer();
  const html = new TextDecoder('windows-1256').decode(buffer);
  const parsed = parseAltafsirHtml(html);

  if (parsed.text) {
    return {
      text: parsed.text,
      page: safePage,
      totalPages: Math.max(parsed.totalPages, safePage),
    };
  }

  // Fallback for Majma al-Bayan when an ayah returns empty from primary mirror
  if (tafsirId === 3 && safePage === 1) {
    const fallbackText = await fetchMajmaFallback(surah, ayah).catch(() => '');
    if (fallbackText) {
      return { text: fallbackText, page: 1, totalPages: 1 };
    }
  }

  return {
    text: 'لم يرد تفسير منفصل لهذه الآية في هذا المصدر؛ قد يكون تفسيرها مدمجاً ضمن الآيات السابقة أو التالية في السورة.',
    page: 1,
    totalPages: 1,
  };
}

export default async function handler(
  req: IncomingMessage & { query?: Record<string, string | string[] | undefined> },
  res: ServerResponse & {
    status?: (code: number) => typeof res;
    json?: (body: unknown) => void;
  }
) {
  const sendJson = (statusCode: number, payload: unknown) => {
    res.statusCode = statusCode;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=604800');
    res.end(JSON.stringify(payload));
  };

  if (req.method !== 'GET') {
    return sendJson(405, { error: 'Method not allowed' });
  }

  try {
    const urlObj = new URL(req.url || '/', 'http://localhost');
    const getParam = (key: string): string => {
      const qVal = req.query?.[key];
      if (typeof qVal === 'string') return qVal;
      if (Array.isArray(qVal) && qVal[0]) return qVal[0];
      return urlObj.searchParams.get(key) || '';
    };

    const tafsirId = Number(getParam('tafsirId'));
    const surah = Number(getParam('surah'));
    const ayah = Number(getParam('ayah'));
    const page = Number(getParam('page') || '1');

    const result = await fetchShiaTafsir({ tafsirId, surah, ayah, page });
    return sendJson(200, result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'تعذر تحميل التفسير';
    const isValidation =
      message.includes('غير مدعوم') || message.includes('غير صالح');
    return sendJson(isValidation ? 400 : 502, { error: message });
  }
}
