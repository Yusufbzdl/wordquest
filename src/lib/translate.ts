import { UILanguage, WordItem } from "@/types/wordquest";

const CACHE_KEY = "wordquest_translations_v1";
const memoryCache = new Map<string, string>();
let cacheLoaded = false;

const JUNK_TOKENS = new Set([
  "don",
  "didn",
  "doesn",
  "isn",
  "wasn",
  "aren",
  "weren",
  "haven",
  "hasn",
  "hadn",
  "won",
  "wouldn",
  "couldn",
  "shouldn",
  "ll",
  "ve",
  "re",
  "uh",
  "um",
  "hmm",
  "ah",
  "eh",
  "oh",
  "mr",
  "mrs",
  "ms",
  "dr",
  "st",
]);

export function isValidFrequencyToken(word: string): boolean {
  const w = word.trim();
  if (w.length < 2) return false;
  if (w.includes("'") || w.includes("’") || w.endsWith(".")) return false;
  if (w.includes("--") || w.startsWith("-") || w.endsWith("-")) return false;
  if (JUNK_TOKENS.has(w.toLowerCase())) return false;
  // Avoid bare URLs or numbers
  if (w.includes("http") || w.includes(".net") || w.includes(".com")) return false;
  if (/^\d+$/.test(w)) return false;
  return true;
}

export function isPlaceholderTranslation(word: string, text?: string): boolean {
  if (!text) return true;
  const trimmed = text.trim();
  if (!trimmed) return true;
  const lowerWord = word.trim().toLowerCase();
  const lowerText = trimmed.toLowerCase();
  // Detect legacy placeholder pattern: "word (A1 #12)" or "word (A1)"
  if (lowerText.startsWith(`${lowerWord} (`) && lowerText.endsWith(")")) return true;
  if (lowerText === lowerWord) return true;
  return false;
}

export function hasRealTranslation(item: WordItem): boolean {
  return (
    !isPlaceholderTranslation(item.word, item.translationTr) ||
    !isPlaceholderTranslation(item.word, item.translationEn)
  );
}

function cacheKey(sourceLang: string, targetLang: string, text: string): string {
  return `${sourceLang}|${targetLang}|${text.trim().toLowerCase()}`;
}

function ensureCacheLoaded(): void {
  if (cacheLoaded || typeof window === "undefined") return;
  cacheLoaded = true;
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return;
    const obj = JSON.parse(raw) as Record<string, string>;
    for (const [k, v] of Object.entries(obj)) {
      if (v) memoryCache.set(k, v);
    }
  } catch {
    // ignore corrupted cache
  }
}

function persistCache(): void {
  if (typeof window === "undefined") return;
  try {
    const obj: Record<string, string> = {};
    const entries = Array.from(memoryCache.entries()).slice(-1500);
    for (const [k, v] of entries) obj[k] = v;
    localStorage.setItem(CACHE_KEY, JSON.stringify(obj));
  } catch {
    // ignore quota errors
  }
}

export function getCachedTranslation(
  sourceLang: string,
  targetLang: string,
  text: string
): string | null {
  ensureCacheLoaded();
  const key = cacheKey(sourceLang, targetLang, text);
  return memoryCache.get(key) ?? null;
}

const inflight = new Map<string, Promise<string | null>>();

export async function fetchWordTranslation(
  sourceLang: string,
  targetLang: UILanguage | string,
  word: string
): Promise<string | null> {
  const cleanWord = word.trim();
  if (!cleanWord || sourceLang === targetLang) return null;

  ensureCacheLoaded();
  const key = cacheKey(sourceLang, targetLang, cleanWord);
  const existing = memoryCache.get(key);
  if (existing) return existing;

  const pending = inflight.get(key);
  if (pending) return pending;

  const promise = (async () => {
    try {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
        cleanWord
      )}&langpair=${encodeURIComponent(sourceLang)}|${encodeURIComponent(targetLang)}`;
      const res = await fetch(url);
      if (!res.ok) return null;
      const data = (await res.json()) as {
        quotaFinished?: boolean;
        responseData?: { translatedText?: string };
      };
      if (data.quotaFinished) return null;
      const translated = data.responseData?.translatedText?.trim();
      if (!translated || isPlaceholderTranslation(cleanWord, translated)) return null;
      memoryCache.set(key, translated);
      persistCache();
      return translated;
    } catch {
      return null;
    } finally {
      inflight.delete(key);
    }
  })();

  inflight.set(key, promise);
  return promise;
}
