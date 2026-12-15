import fs from "node:fs";
import path from "node:path";

const LANGS = [
  { code: "en", paths: ["2018/en/en_50k.txt"], minLen: 2 },
  { code: "de", paths: ["2018/de/de_50k.txt"], minLen: 2 },
  { code: "fr", paths: ["2018/fr/fr_50k.txt"], minLen: 2 },
  { code: "es", paths: ["2018/es/es_50k.txt"], minLen: 2 },
  { code: "it", paths: ["2018/it/it_50k.txt"], minLen: 2 },
  { code: "ja", paths: ["2018/ja/ja_50k.txt", "2016/ja/ja_50k.txt", "2018/ja/ja_full.txt", "2016/ja/ja_full.txt"], minLen: 1 },
  { code: "ko", paths: ["2018/ko/ko_50k.txt", "2016/ko/ko_50k.txt", "2018/ko/ko_full.txt"], minLen: 1 },
  { code: "zh", paths: ["2018/zh_cn/zh_cn_50k.txt", "2016/zh_cn/zh_cn_50k.txt", "2018/zh/zh_50k.txt", "2018/zh_tw/zh_tw_50k.txt"], minLen: 1 },
  { code: "ru", paths: ["2018/ru/ru_50k.txt", "2016/ru/ru_50k.txt"], minLen: 2 },
  { code: "ar", paths: ["2018/ar/ar_50k.txt", "2016/ar/ar_50k.txt"], minLen: 2 },
];

const BASE_URL =
  "https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content";

const OUT_WEB = path.resolve("public", "data", "vocab");
const OUT_MOBILE = path.resolve("mobile", "assets", "vocab");
fs.mkdirSync(OUT_WEB, { recursive: true });
fs.mkdirSync(OUT_MOBILE, { recursive: true });

const CEFR_ORDER = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 };

function cefrFromRank(rank) {
  if (rank < 500) return "A1";
  if (rank < 1500) return "A2";
  if (rank < 3500) return "B1";
  if (rank < 6000) return "B2";
  if (rank < 8500) return "C1";
  return "C2";
}

function isValidToken(token, minLen) {
  if (!token || token.length < minLen) return false;
  if (/^[0-9\p{P}\p{S}]+$/u.test(token)) return false;
  if (/[0-9]/.test(token)) return false;
  return true;
}

async function fetchFirstOk(paths) {
  for (const p of paths) {
    const res = await fetch(`${BASE_URL}/${p}`);
    if (res.ok) return await res.text();
  }
  throw new Error(`No frequency file found for paths: ${paths.join(", ")}`);
}

async function buildPack(lang) {
  const text = await fetchFirstOk(lang.paths);
  const lines = text.split(/\r?\n/);

  const seen = new Set();
  const entries = [];

  for (const line of lines) {
    const spaceIdx = line.indexOf(" ");
    if (spaceIdx <= 0) continue;
    const rawWord = line.slice(0, spaceIdx).trim();
    if (!isValidToken(rawWord, lang.minLen)) continue;
    const lower = rawWord.toLowerCase();
    if (seen.has(lower)) continue;
    seen.add(lower);

    const rank = entries.length;
    const cefr = cefrFromRank(rank);
    // Compact tuple format: [word, cefr, rank+1]
    entries.push([rawWord, cefr, rank + 1]);
  }

  entries.sort((a, b) => CEFR_ORDER[a[1]] - CEFR_ORDER[b[1]] || a[2] - b[2]);

  const byLevel = { A1: 0, A2: 0, B1: 0, B2: 0, C1: 0, C2: 0 };
  for (const [, cefr] of entries) byLevel[cefr]++;

  const payload = JSON.stringify({
    languageCode: lang.code,
    count: entries.length,
    sortedBy: "CEFR_ASC",
    byLevel,
    words: entries,
  });

  fs.writeFileSync(path.join(OUT_WEB, `${lang.code}.json`), payload, "utf8");
  fs.writeFileSync(path.join(OUT_MOBILE, `${lang.code}.json`), payload, "utf8");
  return { code: lang.code, count: entries.length, byLevel, bytes: Buffer.byteLength(payload) };
}

async function main() {
  const manifest = [];
  for (const lang of LANGS) {
    const info = await buildPack(lang);
    manifest.push(info);
    console.log(`${info.code}: ${info.count} words (${Math.round(info.bytes / 1024)} KB)`);
  }
  fs.writeFileSync(
    path.join(OUT_WEB, "manifest.json"),
    JSON.stringify({ totalLanguages: manifest.length, languages: manifest }, null, 2),
    "utf8"
  );
  console.log("Done! Total words:", manifest.reduce((acc, m) => acc + m.count, 0));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
